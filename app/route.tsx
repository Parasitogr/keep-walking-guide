import { useState } from 'react';
import { Text, View, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

const allStops = [
  {
    name: 'White Tower',
    categories: ['History', 'Sea view', 'Photo spots'],
    status: '🟢 Open',
    note: 'Symbol of Thessaloniki',
  },
  {
    name: 'Rotunda',
    categories: ['History', 'Hidden gems', 'Photo spots'],
    status: '🟡 Closes soon',
    note: 'Roman monument with amazing interior',
  },
  {
    name: 'Arch of Galerius',
    categories: ['History', 'Photo spots'],
    status: '🟢 Open',
    note: 'Roman history in the city center',
  },
  {
    name: 'Roman Forum',
    categories: ['History', 'Hidden gems'],
    status: '🟢 Open',
    note: 'Ancient ruins in the heart of the city',
  },
  {
    name: 'Aristotelous Square',
    categories: ['Sea view', 'Photo spots', 'Local cafés'],
    status: '🟢 Always open',
    note: 'Main city square near the sea',
  },
  {
    name: 'Ladadika',
    categories: ['Local cafés', 'Hidden gems'],
    status: '🟢 Open',
    note: 'Food, cafés and nightlife area',
  },
  {
    name: 'Waterfront Promenade',
    categories: ['Sea view', 'Photo spots'],
    status: '🟢 Always open',
    note: 'Perfect for a relaxed walk by the sea',
  },
];

export default function RouteScreen() {
  const params = useLocalSearchParams();

  const selectedInterests =
    typeof params.interests === 'string' && params.interests.length > 0
      ? params.interests.split('|')
      : [];

  const duration =
    typeof params.duration === 'string' ? params.duration : '2';

  const filteredStops =
    selectedInterests.length > 0
      ? allStops.filter((stop) =>
          stop.categories.some((cat) => selectedInterests.includes(cat))
        )
      : allStops;

  let limitedStops = filteredStops;

  if (duration === '1') {
    limitedStops = filteredStops.slice(0, 3);
  } else if (duration === '2') {
    limitedStops = filteredStops.slice(0, 5);
  }

  const [selectedStops, setSelectedStops] = useState<string[]>(
    limitedStops.map((s) => s.name)
  );

  const toggleStop = (name: string) => {
    if (selectedStops.includes(name)) {
      setSelectedStops(selectedStops.filter((s) => s !== name));
    } else {
      setSelectedStops([...selectedStops, name]);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Thessaloniki Walk</Text>

      <Text style={styles.subtitle}>
        Based on: {selectedInterests.join(', ') || 'All interests'} · {duration}h
      </Text>

      <Text style={styles.summary}>
        {selectedStops.length} selected stops · tap to add or remove
      </Text>

      <ScrollView style={styles.list}>
        {limitedStops.map((stop, index) => {
          const isSelected = selectedStops.includes(stop.name);

          return (
            <TouchableOpacity
              key={stop.name}
              style={[
                styles.card,
                { opacity: isSelected ? 1 : 0.45 },
              ]}
              onPress={() => toggleStop(stop.name)}
            >
              <Text
                style={[
                  styles.stopNumber,
                  { backgroundColor: isSelected ? '#111827' : '#9CA3AF' },
                ]}
              >
                {index + 1}
              </Text>

              <View style={styles.stopInfo}>
                <Text style={styles.stopName}>{stop.name}</Text>
                <Text style={styles.status}>{stop.status}</Text>
                <Text style={styles.note}>{stop.note}</Text>
              </View>

              <Text style={styles.selectText}>
                {isSelected ? '✓' : '+'}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <TouchableOpacity
        style={[
          styles.button,
          { opacity: selectedStops.length === 0 ? 0.5 : 1 },
        ]}
        disabled={selectedStops.length === 0}
        onPress={() =>
          router.push({
            pathname: '/live-map',
            params: { stops: selectedStops.join('|') },
          })
        }
      >
        <Text style={styles.buttonText}>Start Tour</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    paddingTop: 70,
    backgroundColor: '#F8F5EF',
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    marginBottom: 8,
    color: '#555',
  },
  summary: {
    fontSize: 15,
    marginBottom: 20,
    color: '#555',
  },
  list: {
    flex: 1,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    alignItems: 'center',
  },
  stopNumber: {
    width: 36,
    height: 36,
    borderRadius: 18,
    color: 'white',
    textAlign: 'center',
    lineHeight: 36,
    fontWeight: 'bold',
    marginRight: 14,
  },
  stopInfo: {
    flex: 1,
  },
  stopName: {
    fontSize: 18,
    fontWeight: '700',
  },
  status: {
    fontSize: 14,
    marginTop: 4,
  },
  note: {
    fontSize: 14,
    marginTop: 2,
    color: '#666',
  },
  selectText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  button: {
    backgroundColor: '#111827',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 16,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
