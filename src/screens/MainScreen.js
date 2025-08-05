import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Button } from 'react-native';
import * as Location from 'expo-location';

import SpeedLimitDisplay from '../components/SpeedLimitDisplay';
import { findClosestSegment } from '../utils/location';
import { saveReport, logDebugMessage } from '../utils/storage';
import segments from '../data/n1_segments.json';

const MainScreen = () => {
  const [location, setLocation] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [speed, setSpeed] = useState(0);
  const [speedLimit, setSpeedLimit] = useState(0);

  const handlePoliceReport = () => {
    if (!location) return;
    const report = {
      type: 'radar',
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      timestamp: new Date().toISOString(),
    };
    saveReport(report);
    alert('Police sighting reported!');
  };

  const handleCorrectionReport = () => {
    if (!location) return;
    const report = {
      type: 'correction',
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      current_limit: speedLimit,
      // In a real app, you'd have a modal to ask for the suggested limit
      suggested_limit: 60,
      timestamp: new Date().toISOString(),
    };
    saveReport(report);
    alert('Speed limit correction reported!');
  };

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied');
        return;
      }

      Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 1000,
          distanceInterval: 1,
        },
        (newLocation) => {
          setLocation(newLocation);
          setSpeed(newLocation.coords.speed * 3.6); // Convert m/s to km/h
          const closestSegment = findClosestSegment(
            newLocation.coords.latitude,
            newLocation.coords.longitude,
            segments
          );
          if (closestSegment) {
            setSpeedLimit(closestSegment.speed_limit_kmh);
            logDebugMessage(`[GPS] lat: ${newLocation.coords.latitude.toFixed(5)}, lng: ${newLocation.coords.longitude.toFixed(5)}, accuracy: ${newLocation.coords.accuracy.toFixed(1)}m`);
            logDebugMessage(`[SEGMENT] matched: ${closestSegment.id}, limit: ${closestSegment.speed_limit_kmh}`);
            const currentKmh = newLocation.coords.speed * 3.6;
            if (currentKmh > closestSegment.speed_limit_kmh) {
                logDebugMessage(`[SPEED] current: ${currentKmh.toFixed(1)} km/h → OVERSPEED`);
                logDebugMessage(`[ALERT] Triggered 'Slow Down!'`);
            }
          }
        }
      );
    })();
  }, []);

  let text = 'Waiting..';
  if (errorMsg) {
    text = errorMsg;
  } else if (location) {
    text = JSON.stringify(location);
  }

  return (
    <SafeAreaView style={styles.container}>
      <SpeedLimitDisplay speedLimit={speedLimit} currentSpeed={speed} />
      <Text style={styles.currentSpeedText}>Your Speed: {speed.toFixed(1)} km/h</Text>
      <View style={styles.debugContainer}>
        <Text style={styles.debugTitle}>GPS Info</Text>
        <Text>Lat: {location?.coords.latitude.toFixed(5)}</Text>
        <Text>Lng: {location?.coords.longitude.toFixed(5)}</Text>
        <Text>Accuracy: {location?.coords.accuracy.toFixed(1)}m</Text>
      </View>
      <View style={styles.buttonContainer}>
        <Button title="🚓 Police Sighted" onPress={handlePoliceReport} />
        <Button title="Incorrect Speed Limit" onPress={handleCorrectionReport} />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  currentSpeedText: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 20,
  },
  debugContainer: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    padding: 10,
    backgroundColor: 'rgba(200, 200, 200, 0.5)',
    borderRadius: 5,
  },
  debugTitle: {
    fontWeight: 'bold',
    marginBottom: 5,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 20,
    position: 'absolute',
    bottom: 80,
  },
});

export default MainScreen;
