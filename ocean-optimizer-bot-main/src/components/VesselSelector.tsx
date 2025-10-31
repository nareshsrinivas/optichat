
import React, { useState } from 'react';
import { VesselType, vesselTypes } from '@/lib/voyageData';
import { Ship } from 'lucide-react';

interface VesselSelectorProps {
  onSelect: (vessel: VesselType) => void;
  selectedVesselId?: string;
  className?: string;
}

const VesselSelector: React.FC<VesselSelectorProps> = ({
  onSelect,
  selectedVesselId,
  className = "",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectedVessel = selectedVesselId
    ? vesselTypes.find(v => v.id === selectedVesselId)
    : null;

  const handleSelect = (vessel: VesselType) => {
    onSelect(vessel);
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="glass-card w-full flex items-center justify-between p-3 transition-all duration-400"
      >
        <div className="flex items-center gap-2">
          <Ship className="h-5 w-5 text-ocean-600" />
          <span className="font-medium">
            {selectedVessel ? selectedVessel.name : "Select Vessel"}
          </span>
        </div>
        <svg
          className={`h-5 w-5 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute z-10 mt-1 w-full glass-panel divide-y divide-gray-200/30 animate-fade-in">
          {vesselTypes.map((vessel) => (
            <button
              key={vessel.id}
              className={`flex w-full items-center gap-2 p-3 text-left hover:bg-white/50 dark:hover:bg-gray-800/30 transition-colors duration-200 ${
                selectedVesselId === vessel.id
                  ? 'bg-primary/10 dark:bg-primary/20'
                  : ''
              }`}
              onClick={() => handleSelect(vessel)}
            >
              <Ship className="h-4 w-4 text-ocean-600" />
              <div>
                <div className="font-medium">{vessel.name}</div>
                <div className="text-xs text-muted-foreground">{vessel.category} · {vessel.capacity}</div>
              </div>
            </button>
          ))}
        </div>
      )}

      {selectedVessel && !isOpen && (
        <div className="glass-card mt-2 p-3 animate-slide-up">
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <div className="text-xs text-muted-foreground">Max Speed</div>
              <div>{selectedVessel.maxSpeed} knots</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Fuel Consumption</div>
              <div>{selectedVessel.fuelConsumption} t/day</div>
            </div>
            <div className="col-span-2 mt-1">
              <div className="text-xs text-muted-foreground">Category</div>
              <div>{selectedVessel.category}</div>
            </div>
            <div className="col-span-2 mt-1">
              <div className="text-xs text-muted-foreground">Capacity</div>
              <div>{selectedVessel.capacity}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VesselSelector;
