import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Info, Wind } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AirQualityProps {
  aqi: number;
  pollutants: {
    co: number;
    no2: number;
    o3: number;
    so2: number;
    pm2_5: number;
    pm10: number;
  };
}

export const AirQuality: React.FC<AirQualityProps> = ({ aqi, pollutants }) => {
  const [expanded, setExpanded] = useState(false);

  const getAQIDetails = (aqi: number) => {
    switch (aqi) {
      case 1: return { label: 'Good', color: 'bg-emerald-500', text: 'text-emerald-400', bg: 'bg-emerald-500/10', desc: 'Satisfactory air quality.', advice: 'Enjoy outdoor activities.' };
      case 2: return { label: 'Fair', color: 'bg-yellow-500', text: 'text-yellow-400', bg: 'bg-yellow-500/10', desc: 'Acceptable air quality.', advice: 'Sensitive groups should limit exertion.' };
      case 3: return { label: 'Moderate', color: 'bg-orange-500', text: 'text-orange-400', bg: 'bg-orange-500/10', desc: 'Moderate health concern.', advice: 'Reduce prolonged exertion.' };
      case 4: return { label: 'Poor', color: 'bg-red-500', text: 'text-red-400', bg: 'bg-red-500/10', desc: 'Health effects possible.', advice: 'Avoid prolonged exertion.' };
      case 5: return { label: 'Very Poor', color: 'bg-purple-500', text: 'text-purple-400', bg: 'bg-purple-500/10', desc: 'Emergency conditions.', advice: 'Avoid all outdoor activity.' };
      default: return { label: 'Unknown', color: 'bg-gray-500', text: 'text-gray-400', bg: 'bg-gray-500/10', desc: 'Data unavailable', advice: '' };
    }
  };

  const details = getAQIDetails(aqi);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className={`rounded-[2rem] p-6 shadow-lg border border-white/10 ${details.bg} backdrop-blur-xl transition-all duration-300`}
    >
      <div className="flex justify-between items-center mb-4 cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div className="flex items-center">
             <div className={`p-2 rounded-full ${details.color} bg-opacity-20 mr-3`}>
                <Wind className={`w-5 h-5 ${details.text}`} />
             </div>
             <div>
                 <h3 className="text-lg font-bold text-white">Air Quality</h3>
                 <p className={`text-sm ${details.text}`}>{details.label}</p>
             </div>
        </div>
        <div className="flex items-center">
            <span className={`px-3 py-1 rounded-full text-white text-xs font-bold ${details.color} mr-2`}>
            AQI {aqi}
            </span>
            {expanded ? <ChevronUp className="w-5 h-5 text-white/50" /> : <ChevronDown className="w-5 h-5 text-white/50" />}
        </div>
      </div>
      
      <div className="relative h-2 bg-white/10 rounded-full mb-4 overflow-hidden">
        <div 
          className={`absolute top-0 left-0 h-full ${details.color}`} 
          style={{ width: `${(aqi / 5) * 100}%` }}
        ></div>
      </div>

      <AnimatePresence>
        {expanded && (
            <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
            >
                <div className="pt-4 border-t border-white/10 text-white">
                    <div className="mb-4">
                        <h4 className="font-semibold mb-1 text-sm text-white/70">Health Advice</h4>
                        <p className="text-sm opacity-90">{details.advice}</p>
                    </div>
                    
                    <h4 className="font-semibold mb-2 text-sm text-white/70">Pollutants (μg/m³)</h4>
                    <div className="grid grid-cols-3 gap-2 text-sm">
                        {Object.entries(pollutants).map(([key, value]) => (
                            <div key={key} className="bg-white/5 p-2 rounded-lg text-center">
                                <span className="block text-[10px] uppercase opacity-50 mb-1">{key.replace('_', '.')}</span>
                                <span className="font-medium">{value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
