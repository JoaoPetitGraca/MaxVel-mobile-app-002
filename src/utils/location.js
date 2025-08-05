// Haversine formula to calculate the distance between two lat/lng points
export function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) *
      Math.cos(deg2rad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in km
  return d;
}

function deg2rad(deg) {
  return deg * (Math.PI / 180);
}

// Find the closest road segment to the user's current location
export function findClosestSegment(userLat, userLon, segments) {
  let closestSegment = null;
  let minDistance = Infinity;

  segments.forEach(segment => {
    // For simplicity, we'll use the 'from' point of the segment
    // A more accurate approach would be to calculate the distance to the line segment
    const distance = getDistance(userLat, userLon, segment.from[0], segment.from[1]);

    if (distance < minDistance) {
      minDistance = distance;
      closestSegment = segment;
    }
  });

  return closestSegment;
}
