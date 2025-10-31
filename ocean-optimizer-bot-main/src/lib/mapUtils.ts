
// Utility functions for working with map data
import { RouteInfo, Port, WeatherData } from './voyageData';

// Function to convert waypoints to a GeoJSON LineString
export const routeToGeoJSON = (route: RouteInfo) => {
  return {
    type: "Feature",
    properties: {
      name: route.name,
      distance: route.distance,
      duration: route.estimatedDuration,
      weatherRisk: route.weatherRisk,
      piracyRisk: route.piracyRisk
    },
    geometry: {
      type: "LineString",
      coordinates: route.waypoints
    }
  };
};

// Function to create GeoJSON for ports
export const portsToGeoJSON = (ports: Port[]) => {
  return {
    type: "FeatureCollection",
    features: ports.map(port => ({
      type: "Feature",
      properties: {
        id: port.id,
        name: port.name,
        country: port.country,
        region: port.region
      },
      geometry: {
        type: "Point",
        coordinates: port.coordinates
      }
    }))
  };
};

// Function to create GeoJSON for weather data points
export const weatherToGeoJSON = (weatherData: WeatherData[]) => {
  return {
    type: "FeatureCollection",
    features: weatherData.map(weather => ({
      type: "Feature",
      properties: {
        time: weather.time,
        windSpeed: weather.windSpeed,
        windDirection: weather.windDirection,
        waveHeight: weather.waveHeight,
        temperature: weather.temperature,
        precipitation: weather.precipitation,
        visibility: weather.visibility,
        pressure: weather.pressure,
        description: weather.description
      },
      geometry: {
        type: "Point",
        coordinates: weather.location
      }
    }))
  };
};

// Calculate bearing between two coordinates (in degrees)
export const calculateBearing = (
  startLng: number, 
  startLat: number, 
  endLng: number, 
  endLat: number
): number => {
  // Convert to radians
  const startLatRad = toRadians(startLat);
  const startLngRad = toRadians(startLng);
  const destLatRad = toRadians(endLat);
  const destLngRad = toRadians(endLng);

  // Calculate bearing
  const y = Math.sin(destLngRad - startLngRad) * Math.cos(destLatRad);
  const x = Math.cos(startLatRad) * Math.sin(destLatRad) -
    Math.sin(startLatRad) * Math.cos(destLatRad) * Math.cos(destLngRad - startLngRad);
  const bearingRad = Math.atan2(y, x);
  
  // Convert to degrees
  let bearingDeg = toDegrees(bearingRad);
  bearingDeg = (bearingDeg + 360) % 360; // Normalize to 0-360
  
  return bearingDeg;
};

// Helper function to convert degrees to radians
const toRadians = (degrees: number): number => {
  return degrees * Math.PI / 180;
};

// Helper function to convert radians to degrees
const toDegrees = (radians: number): number => {
  return radians * 180 / Math.PI;
};

// Calculate distance between two coordinates (in nautical miles)
export const calculateDistance = (
  startLng: number, 
  startLat: number, 
  endLng: number, 
  endLat: number
): number => {
  // Convert to radians
  const startLatRad = toRadians(startLat);
  const startLngRad = toRadians(startLng);
  const destLatRad = toRadians(endLat);
  const destLngRad = toRadians(endLng);

  // Haversine formula
  const dLat = destLatRad - startLatRad;
  const dLng = destLngRad - startLngRad;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(startLatRad) * Math.cos(destLatRad) * 
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  
  // Radius of earth in km is 6371, convert to nautical miles
  const R = 6371 / 1.852;
  return R * c;
};

// Generate a smooth path between two points with intermediate waypoints
export const generateSmoothPath = (
  startLng: number, 
  startLat: number, 
  endLng: number, 
  endLat: number,
  numPoints: number = 10
): [number, number][] => {
  const path: [number, number][] = [];
  
  for (let i = 0; i <= numPoints; i++) {
    const fraction = i / numPoints;
    
    // Linear interpolation
    const lng = startLng + fraction * (endLng - startLng);
    const lat = startLat + fraction * (endLat - startLat);
    
    path.push([lng, lat]);
  }
  
  return path;
};

// Calculate the midpoint between two coordinates
export const calculateMidpoint = (
  startLng: number, 
  startLat: number, 
  endLng: number, 
  endLat: number
): [number, number] => {
  const startLatRad = toRadians(startLat);
  const startLngRad = toRadians(startLng);
  const destLatRad = toRadians(endLat);
  const destLngRad = toRadians(endLng);
  
  const Bx = Math.cos(destLatRad) * Math.cos(destLngRad - startLngRad);
  const By = Math.cos(destLatRad) * Math.sin(destLngRad - startLngRad);
  const midLatRad = Math.atan2(
    Math.sin(startLatRad) + Math.sin(destLatRad),
    Math.sqrt((Math.cos(startLatRad) + Bx) * (Math.cos(startLatRad) + Bx) + By * By)
  );
  const midLngRad = startLngRad + Math.atan2(By, Math.cos(startLatRad) + Bx);
  
  return [toDegrees(midLngRad), toDegrees(midLatRad)];
};
