import React, { useState, useEffect } from 'react';
import { fetchWeather } from './services/weatherService';
import { WeatherData } from './types';
import { CurrentWeather } from './components/CurrentWeather';
import { HourlyForecast } from './components/HourlyForecast';
import { DailyForecast } from './components/DailyForecast';
import { WeatherDetails } from './components/WeatherDetails';
import { SearchBar } from './components/SearchBar';
import { AirQuality } from './components/AirQuality';
import { SunGraph } from './components/SunGraph';
import { Alerts } from './components/Alerts';
import { WeatherMap } from './components/WeatherMap';
import { AIWeatherInsights } from './components/AIWeatherInsights';
import { SkeletonLoader } from './components/SkeletonLoader';
import { Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { cToF } from './utils/units';
import { motion, AnimatePresence } from 'motion/react';

function App() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [unit, setUnit] = useState<'C' | 'F'>('C');
  const [lastCity, setLastCity] = useState<string | undefined>(undefined);
  const [lastCoords, setLastCoords] = useState<{ lat: number; lon: number } | undefined>(undefined);

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }
    return false;
  };

  const sendNotification = (title: string, body: string) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, { body, icon: '/vite.svg' });
    }
  };

  const loadWeather = async (city?: string, lat?: number, lon?: number) => {
    try {
      setLoading(true);
      setError(null);
      if (city) setLastCity(city);
      if (lat && lon) setLastCoords({ lat, lon });

      const data = await fetchWeather(city, lat, lon);
      setWeather(data);

      // Check for alerts and notify
      if (data.alerts && data.alerts.length > 0) {
        const hasPermission = await requestNotificationPermission();
        if (hasPermission) {
          data.alerts.forEach(alert => {
            sendNotification(`Weather Alert: ${alert.event}`, alert.description);
          });
        }
      }

    } catch (err: any) {
      setError('Failed to fetch weather data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    if (lastCity) {
      loadWeather(lastCity);
    } else if (lastCoords) {
      loadWeather(undefined, lastCoords.lat, lastCoords.lon);
    } else {
      loadWeather('London');
    }
  };

  useEffect(() => {
    // Try to get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          loadWeather(undefined, position.coords.latitude, position.coords.longitude);
        },
        (err) => {
          // Default to London if permission denied or error
          loadWeather('London');
        }
      );
    } else {
      loadWeather('London');
    }
  }, []);

  const handleSearch = (city: string) => {
    loadWeather(city);
  };

  const convertTemp = (temp: number) => unit === 'F' ? cToF(temp) : temp;

  // Transform data based on unit
  const displayWeather = weather ? {
    ...weather,
    current: {
      ...weather.current,
      temp: convertTemp(weather.current.temp),
      feelsLike: convertTemp(weather.current.feelsLike),
    },
    hourly: weather.hourly.map(h => ({ ...h, temp: convertTemp(h.temp) })),
    daily: weather.daily.map(d => ({ ...d, min: convertTemp(d.min), max: convertTemp(d.max) })),
  } : null;

  return (
    <div className="min-h-screen bg-[#0F172A] text-white font-sans selection:bg-blue-500 selection:text-white overflow-x-hidden">
      <div className="max-w-7xl mx-auto p-4 md:p-8">
        <header className="mb-8 flex items-center justify-between">
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent"
          >
            WeatherSphere
          </motion.h1>
          <div className="flex items-center gap-3">
            <motion.button 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              onClick={handleRefresh}
              className="bg-white/10 backdrop-blur-md border border-white/10 p-2 rounded-full text-white/80 hover:bg-white/20 transition-all"
              title="Refresh"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </motion.button>
            <motion.button 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              onClick={() => setUnit(unit === 'C' ? 'F' : 'C')}
              className="bg-white/10 backdrop-blur-md border border-white/10 px-4 py-2 rounded-full text-sm font-medium hover:bg-white/20 transition-all"
            >
              °{unit}
            </motion.button>
          </div>
        </header>

        <div className="mb-8 relative z-50">
            <SearchBar onSearch={handleSearch} />
        </div>

        <AnimatePresence mode="wait">
          {loading && !weather ? (
            <motion.div 
              key="loader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <SkeletonLoader />
            </motion.div>
          ) : error ? (
            <motion.div 
              key="error"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-red-500/10 border border-red-500/20 text-red-200 p-6 rounded-3xl flex items-center justify-center"
            >
              <AlertCircle className="w-6 h-6 mr-3" />
              {error}
            </motion.div>
          ) : displayWeather ? (
            <motion.div 
              key="content"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="space-y-6"
            >
              <Alerts alerts={displayWeather.alerts} />

              {/* Top Section: Current + AI */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <CurrentWeather data={displayWeather.current} hourly={displayWeather.hourly} />
                </div>
                <div className="lg:col-span-1">
                  <AIWeatherInsights weather={displayWeather} />
                </div>
              </div>

              {/* Middle Section: Hourly Forecast (Full Width) */}
              <HourlyForecast data={displayWeather.hourly} />

              {/* Bottom Section: Map, Air, Sun, Daily, Details */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column */}
                <div className="lg:col-span-2 space-y-6">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <AirQuality aqi={displayWeather.current.aqi} pollutants={displayWeather.current.pollutants} />
                      <SunGraph sunrise={displayWeather.current.sunrise} sunset={displayWeather.current.sunset} />
                   </div>
                   <WeatherMap 
                     lat={displayWeather.current.coord.lat} 
                     lon={displayWeather.current.coord.lon} 
                     city={displayWeather.current.city} 
                   />
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                  <DailyForecast data={displayWeather.daily} />
                  <WeatherDetails data={displayWeather.current} />
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default App;
