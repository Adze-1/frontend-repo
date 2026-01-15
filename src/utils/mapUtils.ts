
export interface Location {
  longitude: number;
  latitude: number;
}

export interface BoundingBox {
  minLon: number;
  minLat: number;
  maxLon: number;
  maxLat: number;
}

/**
 * Convert degrees to radians
 */
const toRadians = (degrees: number): number => {
  return degrees * (Math.PI / 180);
};

/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in kilometers
 */
export const calculateDistance = (
  coord1: [number, number],
  coord2: [number, number]
): number => {
  const R = 6371; // Earth's radius in kilometers
  const [lon1, lat1] = coord1;
  const [lon2, lat2] = coord2;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

/**
 * Calculate the center point of a polygon
 */
export const getPolygonCenter = (
  coordinates: [number, number][]
): [number, number] => {
  let totalLon = 0;
  let totalLat = 0;

  coordinates.forEach(([lon, lat]) => {
    totalLon += lon;
    totalLat += lat;
  });

  return [totalLon / coordinates.length, totalLat / coordinates.length];
};

/**
 * Calculate area of a polygon in square kilometers
 * Using the shoelace formula
 */
export const calculatePolygonArea = (
  coordinates: [number, number][]
): number => {
  if (coordinates.length < 3) return 0;

  let area = 0;
  for (let i = 0; i < coordinates.length; i++) {
    const j = (i + 1) % coordinates.length;
    area += coordinates[i][0] * coordinates[j][1];
    area -= coordinates[j][0] * coordinates[i][1];
  }

  area = Math.abs(area) / 2;
  
  // Convert to square kilometers (approximate)
  // This is a rough approximation and works better for small areas
  const metersPerDegree = 111320;
  return (area * metersPerDegree * metersPerDegree) / 1000000;
};

/**
 * Format coordinates for display
 */
export const formatCoordinates = (
  coordinates: [number, number],
  precision: number = 6
): string => {
  const [lon, lat] = coordinates;
  return `${lat.toFixed(precision)}°N, ${lon.toFixed(precision)}°E`;
};

/**
 * Get bounding box for a set of coordinates
 */
export const getBoundingBox = (
  coordinates: [number, number][]
): BoundingBox => {
  if (coordinates.length === 0) {
    return { minLon: 0, minLat: 0, maxLon: 0, maxLat: 0 };
  }

  let minLon = coordinates[0][0];
  let maxLon = coordinates[0][0];
  let minLat = coordinates[0][1];
  let maxLat = coordinates[0][1];

  coordinates.forEach(([lon, lat]) => {
    minLon = Math.min(minLon, lon);
    maxLon = Math.max(maxLon, lon);
    minLat = Math.min(minLat, lat);
    maxLat = Math.max(maxLat, lat);
  });

  return { minLon, minLat, maxLon, maxLat };
};

/**
 * Check if a point is inside a polygon
 */
export const isPointInPolygon = (
  point: [number, number],
  polygon: [number, number][]
): boolean => {
  const [x, y] = point;
  let inside = false;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];

    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }

  return inside;
};

/**
 * Convert address to coordinates (mock implementation)
 * In production, use a geocoding service like Nominatim or Google Geocoding API
 */
export const geocodeAddress = async (
  address: string
): Promise<[number, number] | null> => {
  try {
    // Using Nominatim (OpenStreetMap) geocoding service
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        address
      )}&limit=1`
    );
    const data = await response.json();
    
    if (data.length > 0) {
      return [parseFloat(data[0].lon), parseFloat(data[0].lat)];
    }
    return null;
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
};

/**
 * Convert coordinates to address (mock implementation)
 * In production, use a reverse geocoding service
 */
export const reverseGeocode = async (
  coordinates: [number, number]
): Promise<string | null> => {
  try {
    const [lon, lat] = coordinates;
    // Using Nominatim (OpenStreetMap) reverse geocoding service
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`
    );
    const data = await response.json();
    
    if (data.display_name) {
      return data.display_name;
    }
    return null;
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    return null;
  }
};

/**
 * Generate random coordinates within a bounding box (for demo purposes)
 */
export const generateRandomCoordinates = (
  boundingBox: BoundingBox,
  count: number = 1
): [number, number][] => {
  const coordinates: [number, number][] = [];
  
  for (let i = 0; i < count; i++) {
    const lon =
      boundingBox.minLon +
      Math.random() * (boundingBox.maxLon - boundingBox.minLon);
    const lat =
      boundingBox.minLat +
      Math.random() * (boundingBox.maxLat - boundingBox.minLat);
    coordinates.push([lon, lat]);
  }
  
  return coordinates;
};