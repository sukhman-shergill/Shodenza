// Real geolocation math for the "Smart Logistics & Anti-Tamper Containment
// Module" (patent §2.2 layer 3): haversine distance and ray-casting
// point-in-polygon, used to flag a shipment opened/read outside its
// authorized geofenced coordinates.

export interface LatLng {
  lat: number;
  lng: number;
}

const EARTH_RADIUS_METERS = 6371000;

/** Great-circle distance between two coordinates, in meters. */
export function haversineDistanceMeters(a: LatLng, b: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return EARTH_RADIUS_METERS * c;
}

/** Standard ray-casting point-in-polygon test. Polygon is an ordered list of vertices (not necessarily closed). */
export function isPointInPolygon(point: LatLng, polygon: LatLng[]): boolean {
  if (polygon.length < 3) return false;

  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].lng;
    const yi = polygon[i].lat;
    const xj = polygon[j].lng;
    const yj = polygon[j].lat;

    const intersects =
      yi > point.lat !== yj > point.lat &&
      point.lng < ((xj - xi) * (point.lat - yi)) / (yj - yi) + xi;

    if (intersects) inside = !inside;
  }
  return inside;
}

export interface GeofenceCheckResult {
  withinBounds: boolean;
  distanceFromCentroidMeters: number;
}

/** Check a reading against a registered geofence polygon. */
export function checkGeofence(
  point: LatLng,
  polygon: LatLng[],
): GeofenceCheckResult {
  const centroid = polygon.reduce(
    (acc, p) => ({ lat: acc.lat + p.lat / polygon.length, lng: acc.lng + p.lng / polygon.length }),
    { lat: 0, lng: 0 },
  );

  return {
    withinBounds: isPointInPolygon(point, polygon),
    distanceFromCentroidMeters: haversineDistanceMeters(point, centroid),
  };
}

/** Tamper-evidence score (0-100) feeding the risk-fusion engine: 100 = no breach, 0 = confirmed breach. */
export function tamperEvidenceScore(breachCount: number): number {
  if (breachCount <= 0) return 100;
  if (breachCount >= 3) return 0;
  return Math.round(100 - (breachCount / 3) * 100);
}
