import React from 'react';
import { WeatherData } from '../types';
import { format } from 'date-fns';
import { motion } from 'motion/react';

interface DailyForecastProps {
  data: WeatherData['daily'];
}

export const DailyForecast: React.FC<DailyForecastProps> = ({ data }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2rem] p-6 shadow-lg"
    >
      <h3 className="text-lg font-medium text-white/80 mb-6 px-2">7-day forecast</h3>
      <div className="space-y-6">
        {data.map((item, index) => (
          <div key={index} className="flex items-center justify-between group">
            <span className="w-16 text-white font-medium">
              {index === 0 ? 'Today' : format(new Date(item.dt * 1000), 'EEE')}
            </span>
            
            <div className="flex items-center space-x-3 flex-1 justify-center">
              <div className="flex flex-col items-center w-8">
                  <img 
                    src={`https://openweathermap.org/img/wn/${item.icon}.png`} 
                    alt={item.condition}
                    className="w-8 h-8 drop-shadow-sm"
                    referrerPolicy="no-referrer"
                  />
              </div>
              {item.pop > 0 ? (
                <span className="text-xs font-bold text-blue-400 w-8 text-center">{item.pop}%</span>
              ) : (
                <span className="w-8"></span>
              )}
            </div>

            <div className="flex items-center space-x-4 w-32 justify-end">
              <span className="text-white font-bold">{item.max}°</span>
              <div className="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden relative">
                 <div className="absolute left-0 top-0 h-full bg-gradient-to-r from-blue-400 to-yellow-400 rounded-full" style={{ width: '60%', left: '20%' }}></div>
              </div>
              <span className="text-gray-400 font-medium">{item.min}°</span>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};
