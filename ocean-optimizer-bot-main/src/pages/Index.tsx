
import React, { useState, useEffect } from 'react';
import Chatbot from '@/components/Chatbot';
import VoyageMap from '@/components/VoyageMap';
import VesselSelector from '@/components/VesselSelector';
import WeatherDisplay from '@/components/WeatherDisplay';
import { majorPorts, vesselTypes, sampleRoutes, RouteInfo, Port, VesselType } from '@/lib/voyageData';
import { Ship, Navigation, Map } from 'lucide-react';

const Index = () => {
  const [selectedRoute, setSelectedRoute] = useState<RouteInfo | null>(null);
  const [selectedVessel, setSelectedVessel] = useState<VesselType | null>(null);
  const [selectedPort, setSelectedPort] = useState<Port | null>(null);

  // Handle route selection
  const handleRouteSelect = (routeId: string | null) => {
    if (!routeId) {
      setSelectedRoute(null);
      return;
    }
    
    const route = sampleRoutes.find(r => r.id === routeId);
    if (route) {
      setSelectedRoute(route);
      
      // Also clear port selection when route is selected
      setSelectedPort(null);
    }
  };
  
  // Handle vessel selection
  const handleVesselSelect = (vesselId: string | null) => {
    if (!vesselId) {
      setSelectedVessel(null);
      return;
    }
    
    const vessel = vesselTypes.find(v => v.id === vesselId);
    if (vessel) {
      setSelectedVessel(vessel);
    }
  };
  
  // Handle port selection
  const handlePortSelect = (portId: string | null) => {
    if (!portId) {
      setSelectedPort(null);
      return;
    }
    
    const port = majorPorts.find(p => p.id === portId);
    if (port) {
      setSelectedPort(port);
      
      // Also clear route selection when port is selected
      setSelectedRoute(null);
    }
  };

  // Add dynamic styling with classes
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(true);
    }, 100);
    
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-ocean-100 to-background dark:from-voyage-dark dark:to-background overflow-hidden">
      <div className={`container py-8 transition-opacity duration-2000 ${visible ? 'opacity-100' : 'opacity-0'}`}>
        <div className="text-center mb-6 animate-slide-down">
          <div className="inline-block bg-primary/10 text-primary rounded-full px-3 py-1 text-xs font-semibold mb-2">
            SMART TECHNOLOGY
          </div>
          <h1 className="text-4xl font-bold mb-1">Smart Voyage Optimization</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Intelligent routing and optimization for maritime journeys, considering weather, fuel efficiency, and safety.
          </p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {/* Left Column - Chatbot */}
          <div className="lg:col-span-1 animate-slide-up animation-delay-200">
            <Chatbot 
              onSelectRoute={handleRouteSelect}
              onSelectVessel={handleVesselSelect}
              onSelectPort={handlePortSelect}
              className="h-[600px]"
            />
          </div>
          
          {/* Right Column - Map and Data */}
          <div className="lg:col-span-2 space-y-6 animate-slide-up animation-delay-300">
            <div className="glass-panel p-4 rounded-xl">
              <div className="flex items-center gap-2 mb-3">
                <Map className="h-5 w-5 text-ocean-600" />
                <h2 className="text-lg font-semibold">Route Visualization</h2>
              </div>
              <VoyageMap 
                route={selectedRoute} 
                selectedPort={selectedPort}
                className="h-[350px]" 
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Vessel Selection */}
              <div className="animate-slide-up animation-delay-400">
                <div className="flex items-center gap-2 mb-3">
                  <Ship className="h-5 w-5 text-ocean-600" />
                  <h2 className="text-base font-semibold">Vessel</h2>
                </div>
                <VesselSelector 
                  onSelect={(vessel) => setSelectedVessel(vessel)} 
                  selectedVesselId={selectedVessel?.id}
                />
              </div>
              
              {/* Weather Information */}
              <div className="md:col-span-2 animate-slide-up animation-delay-300">
                <div className="flex items-center gap-2 mb-3">
                  <Navigation className="h-5 w-5 text-ocean-600" />
                  <h2 className="text-base font-semibold">Weather Conditions</h2>
                </div>
                <WeatherDisplay route={selectedRoute} />
              </div>
            </div>
          </div>
        </div>
        
        <footer className="mt-12 text-center text-xs text-muted-foreground animate-fade-in animation-delay-400">
          <p>Smart Voyage Optimization System · Designed for efficient maritime operations</p>
        </footer>
      </div>
    </div>
  );
};

export default Index;
