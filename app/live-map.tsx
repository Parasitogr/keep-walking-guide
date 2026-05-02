import { useEffect, useMemo, useState } from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import { Audio } from 'expo-av';
import { router, useLocalSearchParams } from 'expo-router';

const allLocations = [
  { name: 'White Tower', latitude: 40.6265, longitude: 22.9484 },
  { name: 'Rotunda', latitude: 40.6317, longitude: 22.9523 },
  { name: 'Arch of Galerius', latitude: 40.6313, longitude: 22.9520 },
  { name: 'Roman Forum', latitude: 40.6370, longitude: 22.9475 },
  { name: 'Aristotelous Square', latitude: 40.6340, longitude: 22.9415 },
  { name: 'Ladadika', latitude: 40.6346, longitude: 22.9377 },
  { name: 'Waterfront Promenade', latitude: 40.6227, longitude: 22.9506 },
];

function getDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

export default function LiveMapScreen() {
  const [userLocation, setUserLocation] =
    useState<Location.LocationObjectCoords | null>(null);

  const [selectedPlace, setSelectedPlace] = useState<any>(null);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const params = useLocalSearchParams();

  const selectedStopNames =
    typeof params.stops === 'string' ? params.stops.split('|') : [];

  const locations =
    selectedStopNames.length > 0
      ? allLocations.filter((location) =>
          selectedStopNames.includes(location.name)
        )
      : allLocations;

  useEffect(() => {
    async function getLocation() {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        alert('Location permission is needed to show where you are.');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setUserLocation(location.coords);
    }

    getLocation();
  }, []);

  useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [sound]);

  const routeCoordinates = useMemo(() => {
    const stopCoordinates = locations.map((loc) => ({
      latitude: loc.latitude,
      longitude: loc.longitude,
    }));

    if (!userLocation) {
      return stopCoordinates;
    }

    return [
      {
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
      },
      ...stopCoordinates,
    ];
  }, [userLocation, locations]);

  const routeStats = useMemo(() => {
    if (routeCoordinates.length < 2) {
      return {
        distanceKm: 0,
        walkingMinutes: 0,
      };
    }

    let totalKm = 0;

    for (let i = 0; i < routeCoordinates.length - 1; i++) {
      totalKm += getDistanceKm(
        routeCoordinates[i].latitude,
        routeCoordinates[i].longitude,
        routeCoordinates[i + 1].latitude,
        routeCoordinates[i + 1].longitude
      );
    }

    const walkingSpeedKmH = 4.5;
    const walkingMinutes = Math.round((totalKm / walkingSpeedKmH) * 60);

    return {
      distanceKm: totalKm,
      walkingMinutes,
    };
  }, [routeCoordinates]);

  async function playAudio() {
    if (sound) {
      await sound.stopAsync();
      await sound.unloadAsync();
      setSound(null);
      setIsPlaying(false);
      return;
    }

    const { sound: newSound } = await Audio.Sound.createAsync(
      require('../assets/audio/white-tower.mp3')
    );

    setSound(newSound);
    setIsPlaying(true);

    await newSound.playAsync();

    newSound.setOnPlaybackStatusUpdate((status) => {
      if (status.isLoaded && status.didJustFinish) {
        setIsPlaying(false);
        setSound(null);
      }
    });
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        showsUserLocation={true}
        initialRegion={{
          latitude: 40.6317,
          longitude: 22.9444,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        }}
      >
        {routeCoordinates.length > 1 && (
          <Polyline
            coordinates={routeCoordinates}
            strokeWidth={5}
            strokeColor="#111827"
          />
        )}

        {locations.map((loc, index) => (
          <Marker
            key={loc.name}
            coordinate={{
              latitude: loc.latitude,
              longitude: loc.longitude,
            }}
            title={`${index + 1}. ${loc.name}`}
            onPress={() => setSelectedPlace(loc)}
          />
        ))}

        {userLocation && (
          <Marker
            coordinate={{
              latitude: userLocation.latitude,
              longitude: userLocation.longitude,
            }}
            title="You are here"
            pinColor="blue"
          />
        )}
      </MapView>

      <View style={styles.routeBox}>
        <Text style={styles.routeTitle}>Your walking route</Text>

        <Text style={styles.routeText}>
          {locations.length} stops · {routeStats.distanceKm.toFixed(1)} km · about{' '}
          {routeStats.walkingMinutes} min walking
        </Text>
      </View>

      {!userLocation && (
        <View style={styles.loadingBox}>
          <Text style={styles.loadingText}>Finding your location...</Text>
        </View>
      )}

      {selectedPlace && (
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>{selectedPlace.name}</Text>

          <Text style={styles.infoText}>
            A must-see location in Thessaloniki. Tap play to hear the story.
          </Text>

          <TouchableOpacity style={styles.audioButton} onPress={playAudio}>
            <Text style={styles.audioButtonText}>
              {isPlaying ? 'Stop Audio' : '▶ Play Audio'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.exploreButton}
            onPress={() =>
              router.push({
                pathname: '/stop-detail',
                params: { name: selectedPlace.name },
              })
            }
          >
            <Text style={styles.exploreButtonText}>Explore more</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  map: {
    flex: 1,
  },

  routeBox: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    backgroundColor: 'white',
    padding: 14,
    borderRadius: 18,
  },

  routeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },

  routeText: {
    fontSize: 14,
    color: '#555',
  },

  loadingBox: {
    position: 'absolute',
    top: 140,
    left: 20,
    right: 20,
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 16,
    alignItems: 'center',
  },

  loadingText: {
    fontSize: 14,
    fontWeight: '600',
  },

  infoBox: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 20,
  },

  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },

  infoText: {
    marginTop: 6,
    fontSize: 14,
  },

  audioButton: {
    marginTop: 14,
    backgroundColor: '#111827',
    paddingVertical: 14,
    borderRadius: 24,
    alignItems: 'center',
  },

  audioButtonText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '600',
  },

  exploreButton: {
    marginTop: 10,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#111827',
    paddingVertical: 13,
    borderRadius: 24,
    alignItems: 'center',
  },

  exploreButtonText: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '600',
  },
});