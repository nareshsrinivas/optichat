
import React, { useEffect, useState } from 'react';
import { RouteInfo, WeatherData, getWeatherForecast } from '@/lib/voyageData';
import { Cloud, CloudRain, CloudLightning, CloudDrizzle, CloudSnow, Sun, AlertTriangle } from 'lucide-react';

interface WeatherDisplayProps {
  route?: RouteInfo | null;
  className?: string;
}

const WeatherDisplay: React.FC<WeatherDisplayProps> = ({ route, className = "" }) => {
  const [weatherData, setWeatherData] = useState<WeatherData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTimeIndex, setCurrentTimeIndex] = useState(0);

  useEffect(() => {
    if (!route) {
      setWeatherData([]);
      return;
    }

    setIsLoading(true);
    
    // Simulate an API call with a timeout
    const timer = setTimeout(() => {
      const forecast = getWeatherForecast(route);
      setWeatherData(forecast);
      setIsLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [route]);

  if (!route) {
    return (
      <div className={`glass-panel p-4 ${className}`}>
        <div className="text-sm text-center text-muted-foreground">
          Select a route to view weather information
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={`glass-panel p-4 ${className}`}>
        <div className="flex justify-center items-center h-24">
          <div className="animate-pulse-soft">Loading weather data...</div>
        </div>
      </div>
    );
  }

  const getWeatherIcon = (weather: WeatherData) => {
    if (weather.description.includes("Stormy")) {
      return <CloudLightning className="h-6 w-6 text-ocean-700" />;
    } else if (weather.description.includes("Rough")) {
      return <CloudRain className="h-6 w-6 text-ocean-600" />;
    } else if (weather.description.includes("Moderate")) {
      return <CloudDrizzle className="h-6 w-6 text-ocean-500" />;
    } else {
      return <Sun className="h-6 w-6 text-yellow-500" />;
    }
  };

  // Group weather by time (showing 3 time periods)
  const timeGroups = weatherData.reduce<Record<string, WeatherData[]>>((acc, weather) => {
    const date = new Date(weather.time);
    // Group by day
    const key = date.toLocaleDateString();
    if (!acc[key]) acc[key] = [];
    acc[key].push(weather);
    return acc;
  }, {});

  // Get up to 3 days of forecast
  const forecastDays = Object.keys(timeGroups).slice(0, 3);

  // Get the highest risk weather for warnings
  const highRiskWeather = weatherData.find(w => 
    w.windSpeed > 30 || w.waveHeight > 4 || w.precipitation > 4
  );

  return (
    <div className={`glass-panel p-4 ${className}`}>
      <h3 className="text-sm font-semibold mb-3">Weather Forecast: {route.name}</h3>
      
      {highRiskWeather && (
        <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-2 mb-3 flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-orange-500" />
          <div className="text-xs">
            <span className="font-medium">Weather Alert: </span>
            {highRiskWeather.description} expected near waypoint
          </div>
        </div>
      )}
      
      <div className="space-y-3">
        {forecastDays.map((day, dayIndex) => {
          // Get a representative weather for this day (pick the most severe)
          const dayWeather = timeGroups[day].sort(
            (a, b) => b.windSpeed + b.waveHeight - (a.windSpeed + a.waveHeight)
          )[0];
          
          return (
            <div key={day} className="glass-card p-3">
              <div className="flex justify-between items-center">
                <div className="text-xs font-medium">
                  {new Date(dayWeather.time).toLocaleDateString(undefined, {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric'
                  })}
                </div>
                {getWeatherIcon(dayWeather)}
              </div>
              
              <div className="grid grid-cols-2 gap-2 mt-2 text-xs">
                <div>
                  <div className="text-muted-foreground">Wind</div>
                  <div>{Math.round(dayWeather.windSpeed)} knots</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Waves</div>
                  <div>{Math.round(dayWeather.waveHeight * 10) / 10}m</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Visibility</div>
                  <div>{Math.round(dayWeather.visibility)} nm</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Temp</div>
                  <div>{Math.round(dayWeather.temperature)}°C</div>
                </div>
              </div>
              
              <div className="mt-2 text-xs font-medium">
                {dayWeather.description}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
export default WeatherDisplay;
