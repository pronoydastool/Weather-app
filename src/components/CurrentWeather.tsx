import React from 'react';
import { WeatherData } from '../types';
import { MapPin, Navigation, Wind } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { motion } from 'motion/react';

interface CurrentWeatherProps {
  data: WeatherData['current'];
  hourly: WeatherData['hourly'];
}

export const CurrentWeather: React.FC<CurrentWeatherProps> = ({ data, hourly }) => {
  // Prepare data for the graph (next 8 hours)
  const graphData = hourly.map(h => ({
    time: new Date(h.dt * 1000).getHours(),
    temp: h.temp
  }));

  const getWindDirection = (deg: number) => {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return directions[Math.round(deg / 45) % 8];
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-[2rem] p-8 text-white shadow-xl relative overflow-hidden"
    >
      {/* Background Pattern */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl -ml-10 -mb-10 pointer-events-none"></div>

      <div className="relative z-10">
        {/* Header: Location & Time */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <div className="flex items-center space-x-2 mb-1">
              <MapPin className="w-5 h-5 text-blue-200" />
              <h2 className="text-2xl font-bold tracking-tight">{data.city}, {data.country}</h2>
            </div>
            <div className="flex items-center space-x-2 text-blue-200 text-sm ml-1">
               <Navigation className="w-3 h-3" />
               <span>{data.coord.lat.toFixed(2)}° N, {data.coord.lon.toFixed(2)}° E</span>
            </div>
          </div>
          <div className="text-right">
             <div className="text-sm font-medium bg-white/20 backdrop-blur-md px-3 py-1 rounded-full">
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
             </div>
          </div>
        </div>

        {/* Main Weather Content */}
        <div className="flex flex-col md:flex-row items-center justify-between mb-8">
          <div className="flex flex-col items-center md:items-start">
             <div className="flex items-center">
                <span className="text-8xl font-bold tracking-tighter">{data.temp}°</span>
                <div className="flex flex-col ml-4">
                    <span className="text-xl font-medium capitalize">{data.condition}</span>
                    <span className="text-blue-200 capitalize text-sm">{data.description}</span>
                </div>
             </div>
             <div className="mt-2 flex space-x-4 text-sm text-blue-100">
                <span>H: {data.temp + 2}°</span>
                <span>L: {data.temp - 3}°</span>
                <span>Feels like {data.feelsLike}°</span>
             </div>
             
             {/* Wind Display */}
             <div className="mt-4 flex items-center space-x-3 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-xl border border-white/10">
                <div className="flex items-center space-x-2">
                    <Wind className="w-4 h-4 text-blue-200" />
                    <span className="font-medium">{data.windSpeed} m/s</span>
                </div>
                <div className="w-px h-4 bg-white/20"></div>
                <div className="flex items-center space-x-2">
                    <Navigation 
                        className="w-3 h-3 text-blue-200" 
                        style={{ transform: `rotate(${data.windDeg}deg)` }} 
                    />
                    <span className="text-sm text-blue-100">{getWindDirection(data.windDeg)}</span>
                </div>
             </div>
          </div>
          
          <motion.div 
            animate={{ y: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            className="mt-6 md:mt-0"
          >
            <img 
              src={`https://openweathermap.org/img/wn/${data.icon}@4x.png`} 
              alt={data.description}
              className="w-40 h-40 object-contain drop-shadow-2xl"
              referrerPolicy="no-referrer"
            />
          </motion.div>
        </div>

        {/* Temperature Graph */}
        <div className="h-24 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={graphData}>
                    <defs>
                        <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#fbbf24" stopOpacity={0}/>
                        </linearGradient>
                    </defs>
                    <XAxis dataKey="time" hide />
                    <YAxis hide domain={['dataMin - 2', 'dataMax + 2']} />
                    <Area 
                        type="monotone" 
                        dataKey="temp" 
                        stroke="#fbbf24" 
                        strokeWidth={3}
                        fillOpacity={1} 
                        fill="url(#colorTemp)" 
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
};
