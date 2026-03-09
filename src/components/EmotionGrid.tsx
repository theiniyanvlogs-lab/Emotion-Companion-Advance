import React from 'react';
import { motion } from 'motion/react';
import { emotions, Emotion } from '../data/emotions';

interface EmotionGridProps {
  onSelect: (emotion: Emotion) => void;
  selectedId?: string;
}

export const EmotionGrid: React.FC<EmotionGridProps> = ({ onSelect, selectedId }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 p-4 max-h-[60vh] overflow-y-auto custom-scrollbar bg-white/50 backdrop-blur-sm rounded-3xl border border-white/20 shadow-inner">
      {emotions.map((emotion) => (
        <motion.button
          key={emotion.id}
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onSelect(emotion)}
          className={`
            flex flex-col items-center justify-center p-4 rounded-2xl transition-all duration-300
            ${selectedId === emotion.id 
              ? 'bg-indigo-500 text-white shadow-lg ring-4 ring-indigo-200' 
              : 'bg-white hover:bg-indigo-50 text-slate-700 shadow-sm border border-slate-100'}
          `}
        >
          <span className="text-3xl mb-2">{emotion.emoji}</span>
          <span className="text-[10px] font-black uppercase tracking-tighter leading-none mb-1">{emotion.label}</span>
          <span className="text-[11px] font-medium leading-none opacity-80">{emotion.tamilLabel}</span>
        </motion.button>
      ))}
    </div>
  );
};
