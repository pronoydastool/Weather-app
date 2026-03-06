import React from 'react';
import { WeatherData } from '../types';
import { Wind, Droplets, Eye, Gauge, Sun, Thermometer, Moon } from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'motion/react';
import SunCalc from 'suncalc';

interface WeatherDetailsProps {
  data: WeatherData['current'];
}

export const WeatherDetails: React.FC<WeatherDetailsProps> = ({ data }) => {
  const moonIllumination = SunCalc.getMoonIllumination(new Date());
  const moonPhase = moonIllumination.phase; // 0 - 1
  
  let moonPhaseName = '';
  if (moonPhase === 0) moonPhaseName = 'New Moon';
  else if (moonPhase < 0.25) moonPhaseName = 'Waxing Crescent';
  else if (moonPhase === 0.25) moonPhaseName = 'First Quarter';
  else if (moonPhase < 0.5) moonPhaseName = 'Waxing Gibbous';
  else if (moonPhase === 0.5) moonPhaseName = 'Full Moon';
  else if (moonPhase < 0.75) moonPhaseName = 'Waning Gibbous';
  else if (moonPhase === 0.75) moonPhaseName = 'Last Quarter';
  else moonPhaseName = 'Waning Crescent';

  const getFeelsLikeDesc = (temp: number, feelsLike: number, humidity: number, windSpeed: number) => {
    if (feelsLike > temp) {
      if (humidity > 60) return "Humidity makes it feel hotter.";
      return "It feels warmer than actual temp.";
    } else if (feelsLike < temp) {
      if (windSpeed > 5) return "Wind makes it feel cooler.";
      return "It feels cooler than actual temp.";
    }
    return "Similar to actual temperature.";
  };

  const details = [
    {
      label: 'Wind',
      value: `${data.windSpeed} m/s`,
      icon: (
        <div className="relative w-6 h-6 flex items-center justify-center">
           <div className="absolute inset-0 border-2 border-blue-400/30 rounded-full"></div>
           <Wind className="w-4 h-4 text-blue-400" style={{ transform: `rotate(${data.windDeg}deg)` }} />
        </div>
      ),
      desc: `Direction: ${data.windDeg}°`,
      color: 'bg-blue-500/10'
    },
    {
      label: 'Humidity',
      value: `${data.humidity}%`,
      icon: <Droplets className="w-6 h-6 text-cyan-400" />,
      desc: `Dew point: ${(data.temp - ((100 - data.humidity) / 5)).toFixed(1)}°`,
      color: 'bg-cyan-500/10'
    },
    {
      label: 'Visibility',
      value: `${(data.visibility / 1000).toFixed(1)} km`,
      icon: <Eye className="w-6 h-6 text-emerald-400" />,
      desc: data.visibility > 8000 ? "Clear view" : "Reduced",
      color: 'bg-emerald-500/10'
    },
    {
      label: 'Pressure',
      value: `${data.pressure} hPa`,
      icon: <Gauge className="w-6 h-6 text-purple-400" />,
      desc: "Atmospheric",
      color: 'bg-purple-500/10'
    },
    {
      label: 'UV Index',
      value: `${data.uvIndex}`,
      icon: <Sun className="w-6 h-6 text-orange-400" />,
      desc: data.uvIndex > 5 ? 'High' : 'Moderate',
      color: 'bg-orange-500/10'
    },
    {
      label: 'Feels Like',
      value: `${data.feelsLike}°`,
      icon: <Thermometer className="w-6 h-6 text-red-400" />,
      desc: getFeelsLikeDesc(data.temp, data.feelsLike, data.humidity, data.windSpeed),
      color: 'bg-red-500/10'
    },
    {
        label: 'Moon Phase',
        value: `${(moonIllumination.fraction * 100).toFixed(0)}%`,
        icon: <Moon className="w-6 h-6 text-indigo-400" />,
        desc: moonPhaseName,
        color: 'bg-indigo-500/10'
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="grid grid-cols-2 gap-4"
    >
      {details.map((item, index) => (
        <div key={index} className={`bg-white/5 backdrop-blur-md border border-white/10 rounded-[2rem] p-5 hover:bg-white/10 transition-colors ${index === details.length - 1 ? 'col-span-2' : ''}`}>
          <div className="flex items-start justify-between mb-3">
            <div className={`p-2.5 rounded-full ${item.color}`}>
                {item.icon}
            </div>
            <span className="text-white/40 text-xs font-medium uppercase tracking-wider">{item.label}</span>
          </div>
          <div>
            <div className="text-xl font-bold text-white">{item.value}</div>
            <div className="text-xs text-white/50 mt-1">{item.desc}</div>
          </div>
        </div>
      ))}
    </motion.div>
  );
};
