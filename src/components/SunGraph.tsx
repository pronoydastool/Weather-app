import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'motion/react';

interface SunGraphProps {
  sunrise: number;
  sunset: number;
}

export const SunGraph: React.FC<SunGraphProps> = ({ sunrise, sunset }) => {
  const sunriseTime = new Date(sunrise * 1000);
  const sunsetTime = new Date(sunset * 1000);
  const now = new Date();
  
  const dayDuration = sunset - sunrise;
  const elapsed = (now.getTime() / 1000) - sunrise;
  let progress = (elapsed / dayDuration) * 100;
  progress = Math.max(0, Math.min(100, progress));

  const rotation = (progress / 100) * 180 - 90;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2rem] p-6 shadow-lg"
    >
      <h3 className="text-lg font-medium text-white/80 mb-6">Sunrise & Sunset</h3>
      
      <div className="relative h-40 flex items-end justify-center mb-2 overflow-hidden">
        {/* SVG Arc */}
        <svg viewBox="0 0 200 100" className="w-full h-full absolute bottom-0">
            <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2" strokeDasharray="5,5" />
            <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="#fbbf24" strokeWidth="4" strokeDasharray={`${progress * 2.5} 251`} />
        </svg>

        {/* Sun Icon Container */}
        <div 
            className="absolute bottom-0 w-full h-full origin-bottom"
            style={{ 
                transform: `rotate(${rotation}deg)`,
            }}
        >
            <div className="absolute bottom-[80%] left-1/2 -ml-4" style={{ transformOrigin: 'center' }}>
                 <div className="bg-orange-500/20 p-2 rounded-full backdrop-blur-sm">
                    <Sun className="w-6 h-6 text-orange-400 fill-orange-400 animate-pulse" style={{ transform: `rotate(${-rotation}deg)` }} />
                 </div>
            </div>
        </div>

        <div className="absolute bottom-0 w-full flex justify-between px-2 text-sm text-white/60">
            <div className="flex flex-col items-center">
                <span className="font-medium text-white">Sunrise</span>
                <span>{format(sunriseTime, 'h:mm a')}</span>
            </div>
            <div className="flex flex-col items-center">
                <span className="font-medium text-white">Sunset</span>
                <span>{format(sunsetTime, 'h:mm a')}</span>
            </div>
        </div>
    
        <div className="absolute bottom-6 w-full h-[1px] bg-white/10"></div>
      </div>
    </motion.div>
  );
};
