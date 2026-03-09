import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface CartoonCharacterProps {
  emotionId: string;
  isBreathing?: boolean;
}

export const CartoonCharacter: React.FC<CartoonCharacterProps> = ({ emotionId, isBreathing = false }) => {
  // Character color based on emotion
  const getColor = () => {
    switch (emotionId) {
      case 'happy':
      case 'excited':
      case 'playful':
        return '#FFD93D'; // Yellow
      case 'sad':
      case 'lonely':
      case 'tired':
        return '#6BCB77'; // Greenish/Soft
      case 'angry':
      case 'stressed':
      case 'overwhelmed':
        return '#FF6B6B'; // Reddish
      case 'calm':
      case 'relaxed':
      case 'relieved':
        return '#4D96FF'; // Blueish
      default:
        return '#FF9F45'; // Orange default
    }
  };

  const color = getColor();

  // Animation variants
  const variants = {
    idle: {
      y: [0, -10, 0],
      transition: { duration: 3, repeat: Infinity, ease: "easeInOut" }
    },
    excited: {
      y: [0, -40, 0],
      scale: [1, 1.1, 1],
      transition: { duration: 0.5, repeat: Infinity, ease: "easeInOut" }
    },
    sad: {
      scaleY: [1, 0.95, 1],
      x: [-2, 2, -2],
      transition: { duration: 4, repeat: Infinity, ease: "easeInOut" }
    },
    angry: {
      x: [-5, 5, -5],
      transition: { duration: 0.1, repeat: Infinity }
    },
    breathing: {
      scale: [1, 1.2, 1],
      transition: { duration: 4, repeat: Infinity, ease: "easeInOut" }
    }
  };

  const getAnimation = () => {
    if (isBreathing) return "breathing";
    if (['excited', 'happy', 'playful'].includes(emotionId)) return "excited";
    if (['sad', 'lonely', 'tired', 'guilty'].includes(emotionId)) return "sad";
    if (['angry', 'stressed', 'overwhelmed'].includes(emotionId)) return "angry";
    return "idle";
  };

  return (
    <div className="relative w-48 h-48 flex items-center justify-center">
      {/* Shadow */}
      <motion.div 
        animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.1, 0.2] }}
        transition={{ duration: 3, repeat: Infinity }}
        className="absolute bottom-0 w-32 h-4 bg-black/10 rounded-[100%] blur-sm"
      />
      
      {/* Body */}
      <motion.div
        key={emotionId}
        variants={variants}
        animate={getAnimation()}
        className="relative w-32 h-32 rounded-full shadow-xl flex flex-col items-center justify-center"
        style={{ backgroundColor: color }}
      >
        {/* Eyes */}
        <div className="flex gap-6 mb-2">
          <motion.div 
            animate={emotionId === 'tired' ? { height: 2 } : { height: 10 }}
            className="w-3 bg-slate-800 rounded-full" 
          />
          <motion.div 
            animate={emotionId === 'tired' ? { height: 2 } : { height: 10 }}
            className="w-3 bg-slate-800 rounded-full" 
          />
        </div>

        {/* Mouth */}
        <AnimatePresence mode="wait">
          <motion.div
            key={emotionId}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="relative"
          >
            {['happy', 'excited', 'proud', 'playful', 'relieved'].includes(emotionId) ? (
              <div className="w-10 h-5 border-b-4 border-slate-800 rounded-full" />
            ) : ['sad', 'angry', 'fearful', 'lonely', 'guilty'].includes(emotionId) ? (
              <div className="w-10 h-5 border-t-4 border-slate-800 rounded-full mt-4" />
            ) : (
              <div className="w-8 h-1 bg-slate-800 rounded-full mt-2" />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Blush */}
        {['loved', 'embarrassed', 'happy'].includes(emotionId) && (
          <>
            <div className="absolute left-4 top-16 w-4 h-2 bg-pink-400/40 rounded-full blur-[1px]" />
            <div className="absolute right-4 top-16 w-4 h-2 bg-pink-400/40 rounded-full blur-[1px]" />
          </>
        )}
      </motion.div>

      {/* Floating particles for excited */}
      {emotionId === 'excited' && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ y: 0, x: 0, opacity: 0 }}
              animate={{ 
                y: [0, -100], 
                x: [0, (i - 2) * 30],
                opacity: [0, 1, 0],
                scale: [0, 1, 0]
              }}
              transition={{ 
                duration: 1, 
                repeat: Infinity, 
                delay: i * 0.2 
              }}
              className="absolute left-1/2 top-1/2 text-2xl"
            >
              ✨
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};
