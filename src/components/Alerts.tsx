import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'motion/react';

interface AlertsProps {
  alerts: {
    sender_name: string;
    event: string;
    start: number;
    end: number;
    description: string;
  }[];
}

export const Alerts: React.FC<AlertsProps> = ({ alerts }) => {
  if (!alerts || alerts.length === 0) return null;

  return (
    <div className="space-y-4 mb-6">
      {alerts.map((alert, index) => (
        <motion.div 
          key={index}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-red-500/10 backdrop-blur-xl border border-red-500/20 rounded-[2rem] p-6 shadow-lg relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>
          
          <div className="flex items-start relative z-10">
            <div className="bg-red-500/20 p-3 rounded-full mr-4 flex-shrink-0">
                <AlertTriangle className="w-6 h-6 text-red-400" />
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start">
                  <h3 className="text-red-200 font-bold text-lg mb-1">{alert.event}</h3>
                  <span className="text-red-400/60 text-xs bg-red-500/10 px-2 py-1 rounded-full">
                    {format(new Date(alert.start * 1000), 'h:mm a')} - {format(new Date(alert.end * 1000), 'h:mm a')}
                  </span>
              </div>
              <p className="text-red-300/80 text-sm font-medium mb-2 uppercase tracking-wider text-[10px]">{alert.sender_name}</p>
              <p className="text-red-100/90 text-sm leading-relaxed">{alert.description}</p>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};
