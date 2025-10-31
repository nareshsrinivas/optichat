
import React, { useEffect, useRef, useState } from 'react';
import { RouteInfo, Port, majorPorts, getWeatherForecast } from '@/lib/voyageData';
import { routeToGeoJSON, portsToGeoJSON } from '@/lib/mapUtils';
import type { Map as LeafletMap } from 'leaflet';

// Import types for Leaflet
interface LeafletModule {
  map: (element: HTMLElement, options?: any) => LeafletMap;
  tileLayer: (urlTemplate: string, options?: any) => any;
  geoJSON: (geojson: any, options?: any) => any;
  circleMarker: (latlng: [number, number], options?: any) => any;
  marker: (latlng: [number, number], options?: any) => any;
  divIcon: (options: any) => any;
}

interface VoyageMapProps {
  route?: RouteInfo | null;
  selectedPort?: Port | null;
  className?: string;
}

const VoyageMap: React.FC<VoyageMapProps> = ({ 
  route, 
  selectedPort,
  className = ""
}) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const leafletRef = useRef<LeafletModule | null>(null);

  useEffect(() => {
    // We'll use LocationIQ (free) instead of Mapbox
    const loadMap = async () => {
      if (!mapContainer.current) return;
      if (mapRef.current) return;
      
      try {
        // Use LeafletJS for the map (free, no API key required)
        const L = await import('leaflet');
        await import('leaflet/dist/leaflet.css');
        
        // Store Leaflet module reference
        leafletRef.current = L;
        
        // Initialize map
        const map = L.map(mapContainer.current).setView([20, 0], 2);
        
        // Add OpenStreetMap tile layer (free)
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(map);
        
        // Add port markers
        const portGeoJSON = portsToGeoJSON(majorPorts);
        L.geoJSON(portGeoJSON as any, {
          pointToLayer: (feature, latlng) => {
            return L.circleMarker(latlng, {
              radius: 6,
              fillColor: "#42A5F5",
              color: "#1976D2",
              weight: 1,
              opacity: 1,
              fillOpacity: 0.8
            });
          },
          onEachFeature: (feature, layer) => {
            layer.bindPopup(`
              <strong>${feature.properties.name}</strong><br>
              ${feature.properties.country}
            `);
          }
        }).addTo(map);
        
        mapRef.current = map;
        setMapLoaded(true);
      } catch (error) {
        console.error("Error loading map:", error);
      }
    };

    loadMap();

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Effect to update the map when the route changes
  useEffect(() => {
    if (!mapLoaded || !mapRef.current || !route || !leafletRef.current) return;
    
    const map = mapRef.current;
    const L = leafletRef.current;
    
    // Clear existing route layers
    map.eachLayer((layer: any) => {
      if (layer._path) {
        map.removeLayer(layer);
      }
    });
    
    // Add the new route
    const routeGeoJSON = routeToGeoJSON(route);
    const routeLayer = L.geoJSON(routeGeoJSON as any, {
      style: {
        color: "#1E88E5",
        weight: 3,
        opacity: 0.8,
        dashArray: "5, 5"
      }
    }).addTo(map);
    
    // Get weather data for the route
    const weatherData = getWeatherForecast(route);
    
    // Add a few weather markers
    const samplePoints = [0, Math.floor(weatherData.length / 2), weatherData.length - 1];
    samplePoints.forEach(index => {
      if (index < weatherData.length) {
        const weather = weatherData[index];
        const [lng, lat] = weather.location;
        
        // Create a weather icon based on conditions
        const weatherIcon = L.divIcon({
          html: `<div class="flex flex-col items-center">
                  <div class="text-xs font-semibold">${Math.round(weather.windSpeed)} kts</div>
                  <div class="text-xs">${Math.round(weather.waveHeight * 10) / 10}m</div>
                </div>`,
          className: 'weather-icon glass-card p-2',
          iconSize: [40, 40]
        });
        
        L.marker([lat, lng], { icon: weatherIcon }).addTo(map)
          .bindPopup(`
            <strong>Weather at ${new Date(weather.time).toLocaleString()}</strong><br>
            ${weather.description}<br>
            Wind: ${Math.round(weather.windSpeed)} knots<br>
            Waves: ${Math.round(weather.waveHeight * 10) / 10}m<br>
            Visibility: ${Math.round(weather.visibility)} nm<br>
            Temperature: ${Math.round(weather.temperature)}°C
          `);
      }
    });
    
    // Fit the map to the route bounds
    const bounds = routeLayer.getBounds();
    map.fitBounds(bounds, { padding: [30, 30] });
    
  }, [route, mapLoaded]);
  
  // Effect to focus on a selected port
  useEffect(() => {
    if (!mapLoaded || !mapRef.current || !selectedPort) return;
    
    const map = mapRef.current;
    const [lng, lat] = selectedPort.coordinates;
    
    map.setView([lat, lng], 6, { animate: true });
    
  }, [selectedPort, mapLoaded]);

  return (
    <div className={`voyage-map-container relative ${className}`}>
      <div ref={mapContainer} className="voyage-map" />
      <div className="absolute bottom-4 left-4 glass-card p-3 z-10">
        <div className="text-sm font-medium">
          {route ? (
            <>
              <div>{route.name}</div>
              <div className="text-xs text-muted-foreground">
                {route.distance} nm · {Math.round(route.estimatedDuration / 24)} days
              </div>
            </>
          ) : (
            "Select a route"
          )}
        </div>
      </div>
    </div>
  );
};
export default VoyageMap;
