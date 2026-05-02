import { Text, View, TouchableOpacity, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

export default function StopDetailScreen() {
  const params = useLocalSearchParams();
  const name = typeof params.name === 'string' ? params.name : 'Unknown place';

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{name}</Text>

      <View style={styles.imagePlaceholder}>
        <Text style={styles.imageText}>Image / Carousel here</Text>
      </View>

      <Text style={styles.description}>
        This is one of the most interesting places in Thessaloniki. Here the user
        will see photos, listen to the story, and decide whether to explore more.
      </Text>

      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>▶ Play Story</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.secondaryButton}>
        <Text style={styles.secondaryText}>🚶 Explore inside</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.secondaryButton}>
        <Text style={styles.secondaryText}>🎟️ Plan your visit</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Text style={styles.backText}>Back to map</Text>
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
    marginBottom: 20,
  },
  imagePlaceholder: {
    height: 220,
    borderRadius: 24,
    backgroundColor: '#DDD6C8',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  imageText: {
    color: '#555',
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 24,
  },
  button: {
    backgroundColor: '#111827',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: 'white',
    paddingVertical: 15,
    borderRadius: 24,
    alignItems: 'center',
    marginBottom: 10,
  },
  secondaryText: {
    fontWeight: '600',
  },
  backButton: {
    marginTop: 18,
    alignItems: 'center',
  },
  backText: {
    color: '#555',
    fontWeight: '600',
  },
});