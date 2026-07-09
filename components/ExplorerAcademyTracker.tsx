import React from 'react';
import { motion } from 'framer-motion';

interface ExplorerAcademyTrackerProps {
  progress: number; // 0 to 100
  title?: string;
}

const ExplorerAcademyTracker: React.FC<ExplorerAcademyTrackerProps> = ({ progress = 0, title = 'Explorer Academy' }) => {
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="glass-panel p-4 rounded-3xl flex items-center gap-4 hover:shadow-[0_0_15px_rgba(204,255,0,0.1)] transition-shadow">
      <div className="relative flex items-center justify-center w-20 h-20">
        {/* Background Ring */}
        <svg className="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 80 80">
          <circle
            cx="40"
            cy="40"
            r={radius}
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth="6"
            fill="transparent"
          />
          {/* Animated Progress Ring */}
          <motion.circle
            cx="40"
            cy="40"
            r={radius}
            stroke="#CCFF00"
            strokeWidth="6"
            fill="transparent"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            strokeLinecap="round"
          />
        </svg>
        <div className="text-center font-bold text-white tabular-nums">
          {progress}%
        </div>
      </div>
      <div>
        <h4 className="text-sm font-bold text-white tracking-wider">{title}</h4>
        <p className="text-xs text-slate-400">Complete modules to earn rewards</p>
      </div>
    </div>
  );
};

export default ExplorerAcademyTracker;
