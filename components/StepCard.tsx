
import React from 'react';
import { CameraIcon, PlayIcon } from './ui/Icons';
import { ACCENT_COLOR } from '../constants';

interface StepCardProps {
  number: number;
  title: string;
  description: string;
  isActive: boolean;
  isCompleted?: boolean;
  children?: React.ReactNode;
}

export const StepCard: React.FC<StepCardProps> = ({ 
  number, 
  title, 
  description, 
  isActive, 
  isCompleted, 
  children 
}) => {
  return (
    <div className={`relative flex flex-col h-full rounded-2xl transition-all duration-500 border overflow-hidden ${
      isActive 
        ? 'border-[#ccff00]/30 bg-[#161616]' 
        : isCompleted 
          ? 'border-white/10 bg-[#0f0f0f]' 
          : 'border-white/5 bg-[#0f0f0f] opacity-80'
    }`}>
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-[#ccff00]/60 tracking-[0.2em] mb-1">STEP 0{number}</span>
            <h3 className="text-xl font-extrabold tracking-tight">{title}</h3>
          </div>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors ${
            isActive ? 'border-[#ccff00] text-[#ccff00]' : 'border-white/10 text-white/10'
          }`}>
            {isCompleted ? <PlayIcon className="w-4 h-4" /> : <span className="text-xs font-bold">{number}</span>}
          </div>
        </div>
        <p className="text-sm text-white/50 leading-relaxed mb-6">{description}</p>
        
        <div className="relative flex-grow">
          {children}
        </div>
      </div>
    </div>
  );
};
