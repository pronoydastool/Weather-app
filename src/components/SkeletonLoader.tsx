import React from 'react';
import { motion } from 'motion/react';

export const SkeletonLoader = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-pulse">
      {/* Left Column */}
      <div className="lg:col-span-2 space-y-6">
        {/* Current Weather Skeleton */}
        <div className="bg-white/5 border border-white/10 rounded-[2rem] h-[400px] w-full"></div>
        
        {/* Hourly Forecast Skeleton */}
        <div className="bg-white/5 border border-white/10 rounded-[2rem] h-[200px] w-full"></div>
        
        {/* Grid for AQI and Sun */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white/5 border border-white/10 rounded-[2rem] h-[200px] w-full"></div>
          <div className="bg-white/5 border border-white/10 rounded-[2rem] h-[200px] w-full"></div>
        </div>
      </div>

      {/* Right Column */}
      <div className="space-y-6">
        {/* Daily Forecast Skeleton */}
        <div className="bg-white/5 border border-white/10 rounded-[2rem] h-[400px] w-full"></div>
        
        {/* Details Grid Skeleton */}
        <div className="grid grid-cols-2 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white/5 border border-white/10 rounded-[2rem] h-[120px] w-full"></div>
          ))}
        </div>
      </div>
    </div>
  );
};
