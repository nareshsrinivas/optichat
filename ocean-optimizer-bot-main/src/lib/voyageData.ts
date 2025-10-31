
// Sample vessel types with their characteristics
export interface VesselType {
  id: string;
  name: string;
  category: string;
  maxSpeed: number; // knots
  fuelConsumption: number; // tonnes per day at max speed
  capacity: string;
  description: string;
}

export const vesselTypes: VesselType[] = [
  {
    id: "container-panamax",
    name: "Panamax Container Ship",
    category: "Container",
    maxSpeed: 24,
    fuelConsumption: 80,
    capacity: "4,500 TEU",
    description: "Container ship designed to fit through the Panama Canal locks."
  },
  {
    id: "container-postpanamax",
    name: "Post-Panamax Container Ship",
    category: "Container",
    maxSpeed: 25,
    fuelConsumption: 150,
    capacity: "8,500 TEU",
    description: "Larger container ship that exceeds Panama Canal dimensions."
  },
  {
    id: "tanker-vlcc",
    name: "Very Large Crude Carrier (VLCC)",
    category: "Tanker",
    maxSpeed: 15,
    fuelConsumption: 100,
    capacity: "300,000 DWT",
    description: "Large oil tanker designed for transporting crude oil."
  },
  {
    id: "bulkcarrier-capesize",
    name: "Capesize Bulk Carrier",
    category: "Bulk Carrier",
    maxSpeed: 14,
    fuelConsumption: 60,
    capacity: "180,000 DWT",
    description: "Large bulk carrier typically transporting coal, iron ore, etc."
  },
  {
    id: "cruise-luxury",
    name: "Luxury Cruise Ship",
    category: "Cruise",
    maxSpeed: 22,
    fuelConsumption: 70,
    capacity: "3,000 passengers",
    description: "Premium passenger vessel for luxury cruise vacations."
  }
];

// Major ports for route planning
export interface Port {
  id: string;
  name: string;
  coordinates: [number, number]; // [longitude, latitude]
  region: string;
  country: string;
}

export const majorPorts: Port[] = [
  {
    id: "rotterdam",
    name: "Rotterdam",
    coordinates: [4.4059, 51.9044],
    region: "Europe",
    country: "Netherlands"
  },
  {
    id: "singapore",
    name: "Singapore",
    coordinates: [103.8198, 1.3521],
    region: "Asia",
    country: "Singapore"
  },
  {
    id: "shanghai",
    name: "Shanghai",
    coordinates: [121.4737, 31.2304],
    region: "Asia",
    country: "China"
  },
  {
    id: "newyork",
    name: "New York",
    coordinates: [-74.0060, 40.7128],
    region: "North America",
    country: "USA"
  },
  {
    id: "losangeles",
    name: "Los Angeles",
    coordinates: [-118.2437, 34.0522],
    region: "North America",
    country: "USA"
  },
  {
    id: "durban",
    name: "Durban",
    coordinates: [31.0218, -29.8587],
    region: "Africa",
    country: "South Africa"
  },
  {
    id: "sydney",
    name: "Sydney",
    coordinates: [151.2093, -33.8688],
    region: "Oceania",
    country: "Australia"
  },
  {
    id: "santos",
    name: "Santos",
    coordinates: [-46.3333, -23.9608],
    region: "South America",
    country: "Brazil"
  }
];

// Sample pre-defined routes
export interface RouteInfo {
  id: string;
  name: string;
  origin: string; // port ID
  destination: string; // port ID
  distance: number; // nautical miles
  estimatedDuration: number; // hours
  waypoints: [number, number][]; // [longitude, latitude][]
  fuelConsumption: number; // tonnes (for a standard vessel)
  weatherRisk: "low" | "moderate" | "high";
  piracyRisk: "low" | "moderate" | "high";
}

export const sampleRoutes: RouteInfo[] = [
  {
    id: "ny-rdam",
    name: "New York to Rotterdam",
    origin: "newyork",
    destination: "rotterdam",
    distance: 3459,
    estimatedDuration: 144, // 6 days
    waypoints: [
      [-74.0060, 40.7128], // New York
      [-42.0000, 45.0000], // Mid-Atlantic
      [-20.0000, 48.0000], // Near Azores
      [4.4059, 51.9044]    // Rotterdam
    ],
    fuelConsumption: 480, // tonnes
    weatherRisk: "moderate",
    piracyRisk: "low"
  },
  {
    id: "sgp-syd",
    name: "Singapore to Sydney",
    origin: "singapore",
    destination: "sydney",
    distance: 4456,
    estimatedDuration: 178, // ~7.5 days
    waypoints: [
      [103.8198, 1.3521],  // Singapore
      [110.0000, -5.0000], // Java Sea
      [125.0000, -10.0000], // Timor Sea
      [145.0000, -20.0000], // Coral Sea
      [151.2093, -33.8688]  // Sydney
    ],
    fuelConsumption: 535, // tonnes
    weatherRisk: "moderate",
    piracyRisk: "moderate"
  },
  {
    id: "la-shg",
    name: "Los Angeles to Shanghai",
    origin: "losangeles",
    destination: "shanghai",
    distance: 5870,
    estimatedDuration: 245, // ~10 days
    waypoints: [
      [-118.2437, 34.0522], // Los Angeles
      [-170.0000, 40.0000], // North Pacific
      [-155.0000, 35.0000], // North Pacific
      [180.0000, 35.0000],  // International Date Line
      [155.0000, 35.0000],  // North Pacific
      [121.4737, 31.2304]   // Shanghai
    ],
    fuelConsumption: 705, // tonnes
    weatherRisk: "high",
    piracyRisk: "low"
  }
];

// Mock weather data for demonstration
export interface WeatherData {
  location: [number, number]; // [longitude, latitude]
  time: string; // ISO string
  windSpeed: number; // knots
  windDirection: number; // degrees (0-360)
  waveHeight: number; // meters
  temperature: number; // celsius
  precipitation: number; // mm/hour
  visibility: number; // nautical miles
  pressure: number; // hPa
  description: string;
}

export const getWeatherForecast = (
  route: RouteInfo, 
  forecastHours: number = 72
): WeatherData[] => {
  // This is mock data - in a real application, this would come from a weather API
  const forecast: WeatherData[] = [];
  
  route.waypoints.forEach((waypoint, index) => {
    // Create weather data points for each waypoint
    for (let hour = 0; hour < forecastHours; hour += 6) { // Every 6 hours
      const timeOffset = new Date();
      timeOffset.setHours(timeOffset.getHours() + hour);
      
      // Randomize weather data (for demonstration)
      const windSpeed = 10 + Math.random() * 20; // 10-30 knots
      const waveHeight = 1 + Math.random() * 3; // 1-4 meters
      
      // Higher risk routes have more severe weather
      const severityMultiplier = 
        route.weatherRisk === "high" ? 1.5 : 
        route.weatherRisk === "moderate" ? 1.2 : 1;
      
      forecast.push({
        location: waypoint,
        time: timeOffset.toISOString(),
        windSpeed: windSpeed * severityMultiplier,
        windDirection: Math.floor(Math.random() * 360),
        waveHeight: waveHeight * severityMultiplier,
        temperature: 15 + Math.random() * 10, // 15-25 celsius
        precipitation: Math.random() * 5 * severityMultiplier, // 0-5 mm/hour
        visibility: 10 - (Math.random() * 5 * severityMultiplier), // 5-10 nautical miles
        pressure: 1010 - (Math.random() * 20), // 990-1010 hPa
        description: getWeatherDescription(windSpeed * severityMultiplier, waveHeight * severityMultiplier)
      });
    }
  });
  
  return forecast;
};

// Helper to generate weather descriptions
const getWeatherDescription = (windSpeed: number, waveHeight: number): string => {
  if (windSpeed > 40 || waveHeight > 5) {
    return "Stormy with high waves";
  } else if (windSpeed > 25 || waveHeight > 3) {
    return "Rough seas with strong winds";
  } else if (windSpeed > 15 || waveHeight > 2) {
    return "Moderate seas with fresh breeze";
  } else {
    return "Calm seas with light winds";
  }
};

// Sample chatbot responses
export const chatbotResponses = {
  greeting: [
    "Welcome to Smart Voyage Optimization for Ocean. How can I assist with your maritime journey today?",
    "Hello, I'm your Smart Voyage assistant. Would you like to plan a new route or check the status of an existing voyage?",
    "Greetings, captain. I'm here to help optimize your ocean voyage. What information do you need today?"
  ],
  routeQuestion: [
    "I can help you find the optimal route. Could you please specify your departure port, destination, and vessel type?",
    "To plan your route, I'll need to know where you're sailing from and to, as well as what type of vessel you're using.",
    "Let's find the best route for your voyage. Which ports are you traveling between, and what vessel will you be using?"
  ],
  weatherQuestion: [
    "I can provide weather forecasts along your route. For which voyage would you like weather information?",
    "Weather conditions are crucial for safe and efficient voyaging. Which route's forecast would you like to see?",
    "I can show you detailed weather data for your voyage. Which route are you interested in?"
  ],
  unknownQuery: [
    "I'm not sure I understand. Could you rephrase your question about voyage optimization?",
    "I don't have enough information to answer that. Could you provide more details about your voyage requirements?",
    "I'm still learning about maritime operations. Could you ask your question differently or provide more context?"
  ]
};

// Helper function to get a random response from a category
export const getRandomResponse = (category: keyof typeof chatbotResponses): string => {
  const responses = chatbotResponses[category];
  return responses[Math.floor(Math.random() * responses.length)];
};

// Calculate a simplified optimal route
export const calculateOptimalRoute = (
  origin: string,
  destination: string,
  vesselType: string,
  priorityFactor: "fuel" | "time" | "safety" | "balanced" = "balanced"
): RouteInfo | null => {
  // Find existing route or create new one
  const existingRoute = sampleRoutes.find(
    route => route.origin === origin && route.destination === destination
  );
  
  if (!existingRoute) {
    // In a real app, we would calculate a new route
    // For now, just return null to indicate no route found
    return null;
  }
  
  // Adjust estimated duration and fuel consumption based on vessel type and priority
  const vessel = vesselTypes.find(v => v.id === vesselType);
  if (!vessel) return existingRoute; // If vessel not found, return original route
  
  // Copy the route to avoid modifying the original
  const optimizedRoute = { ...existingRoute };
  
  // Apply vessel-specific adjustments
  const speedFactor = vessel.maxSpeed / 20; // Normalize against a reference speed of 20 knots
  
  // Apply priority factor adjustments
  let timeFactor = 1.0;
  let fuelFactor = 1.0;
  let safetyMargin = 0;
  
  switch (priorityFactor) {
    case "fuel":
      timeFactor = 1.2; // 20% slower
      fuelFactor = 0.8; // 20% less fuel
      break;
    case "time":
      timeFactor = 0.9; // 10% faster
      fuelFactor = 1.2; // 20% more fuel
      break;
    case "safety":
      timeFactor = 1.1; // 10% slower
      safetyMargin = 0.2; // Additional safety margin
      break;
    case "balanced":
    default:
      // No adjustment
      break;
  }
  
  // Calculate adjusted duration and fuel consumption
  optimizedRoute.estimatedDuration = 
    Math.round(existingRoute.estimatedDuration / speedFactor * timeFactor);
  
  optimizedRoute.fuelConsumption = 
    Math.round(existingRoute.fuelConsumption * fuelFactor * vessel.fuelConsumption / 80);
  
  return optimizedRoute;
};
