import { useState } from 'react';
import { Text, View, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';

export default function InterestsScreen() {
  const [selected, setSelected] = useState<string[]>([]);
  const [duration, setDuration] = useState('2');

  const interests = [
    'History',
    'Sea view',
    'Photo spots',
    'Local cafés',
    'Hidden gems',
  ];

  const toggleInterest = (item: string) => {
    if (selected.includes(item)) {
      setSelected(selected.filter((i) => i !== item));
    } else {
      setSelected([...selected, item]);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>What would you like to explore?</Text>

      <Text style={styles.subtitle}>
        Pick your interests and available time.
      </Text>

      <Text style={styles.sectionTitle}>Interests</Text>

      <View style={styles.chips}>
        {interests.map((item) => {
          const isSelected = selected.includes(item);

          return (
            <TouchableOpacity
              key={item}
              onPress={() => toggleInterest(item)}
              style={[
                styles.chip,
                { backgroundColor: isSelected ? '#111827' : 'white' },
              ]}
            >
              <Text style={{ color: isSelected ? 'white' : 'black' }}>
                {item}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={styles.sectionTitle}>How much time do you have?</Text>

      <View style={styles.chips}>
        {['1', '2', '3'].map((time) => {
          const isSelected = duration === time;

          return (
            <TouchableOpacity
              key={time}
              onPress={() => setDuration(time)}
              style={[
                styles.chip,
                { backgroundColor: isSelected ? '#111827' : 'white' },
              ]}
            >
              <Text style={{ color: isSelected ? 'white' : 'black' }}>
                {time} {time === '1' ? 'hour' : 'hours'}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={() =>
          router.push({
            pathname: '/route',
            params: {
              interests: selected.join('|'),
              duration,
            },
          })
        }
      >
        <Text style={styles.buttonText}>Create My Route</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    backgroundColor: '#F8F5EF',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 24,
    color: '#555',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 10,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 28,
  },
  chip: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 24,
  },
  button: {
    backgroundColor: '#111827',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});