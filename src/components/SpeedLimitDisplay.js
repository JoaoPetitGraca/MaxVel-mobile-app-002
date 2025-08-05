import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const SpeedLimitDisplay = ({ speedLimit, currentSpeed }) => {
  const isOverspeeding = currentSpeed > speedLimit;

  return (
    <View
      style={[
        styles.circle,
        isOverspeeding && styles.overspeedingCircle,
      ]}>
      <Text style={[styles.speedLimitText, isOverspeeding && styles.overspeedingText]}>
        {speedLimit}
      </Text>
      <Text style={styles.kmhText}>km/h</Text>
      {isOverspeeding && <Text style={styles.slowDownText}>Slow Down!</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  circle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 10,
    borderColor: 'red',
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  overspeedingCircle: {
    backgroundColor: 'red',
  },
  speedLimitText: {
    fontSize: 80,
    fontWeight: 'bold',
    color: 'black',
  },
  overspeedingText: {
    color: 'white',
  },
  kmhText: {
    fontSize: 20,
    color: 'gray',
  },
  slowDownText: {
    position: 'absolute',
    bottom: -40,
    fontSize: 24,
    color: 'red',
    fontWeight: 'bold',
  },
});

export default SpeedLimitDisplay;
