import React from 'react';
import { WeatherData } from '../types';
import { format } from 'date-fns';
import { motion } from 'motion/react';

interface HourlyForecastProps {
  data: WeatherData['hourly'];
}

export const HourlyForecast: React.FC<HourlyForecastProps> = ({ data }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2rem] p-6 shadow-lg"
    >
      <h3 className="text-lg font-medium text-white/80 mb-4 px-2">Hourly forecast</h3>
      <div className="flex overflow-x-auto pb-4 space-x-4 scrollbar-hide">
        {data.map((item, index) => (
          <div 
            key={index} 
            className="flex flex-col items-center min-w-[80px] p-3 rounded-2xl hover:bg-white/5 transition-colors"
          >
            <span className="text-sm text-gray-400 mb-2">
              {index === 0 ? 'Now' : format(new Date(item.dt * 1000), 'h a')}
            </span>
            <img 
              src={`https://openweathermap.org/img/wn/${item.icon}.png`} 
              alt={item.condition}
              className="w-10 h-10 mb-1 drop-shadow-md"
              referrerPolicy="no-referrer"
            />
            <span className="text-lg font-bold text-white">{item.temp}°</span>
            <div className="flex flex-col items-center mt-2 space-y-1">
                {item.pop > 0 && (
                    <span className="text-[10px] font-bold text-blue-400 bg-blue-400/10 px-2 py-0.5 rounded-full">
                        {item.pop}%
                    </span>
                )}
                <span className="text-[10px] text-orange-400 font-medium">UV {item.uvIndex}</span>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};
