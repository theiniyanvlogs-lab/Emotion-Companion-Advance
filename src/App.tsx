/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { EmotionGrid } from './components/EmotionGrid';
import { CartoonCharacter } from './components/CartoonCharacter';
import { MotivationBubble } from './components/MotivationBubble';
import { VoiceInput } from './components/VoiceInput';
import { Emotion, emotions } from './data/emotions';
import { messages } from './data/messages';
import { Moon, Sun, History, Wind, Volume2, VolumeX, Trash2 } from 'lucide-react';

export default function App() {
  const [selectedEmotion, setSelectedEmotion] = useState<Emotion>(emotions[0]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [moodHistory, setMoodHistory] = useState<{ emotion: string; time: string }[]>([]);
  const [isBreathing, setIsBreathing] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  
  const characterAreaRef = useRef<HTMLDivElement>(null);

  // Initialize message and history
  useEffect(() => {
    const randomMsg = messages[selectedEmotion.id][Math.floor(Math.random() * messages[selectedEmotion.id].length)];
    setCurrentMessage(randomMsg);

    // Load history
    const savedHistory = localStorage.getItem('moodHistory');
    if (savedHistory) {
      setMoodHistory(JSON.parse(savedHistory));
    }
  }, []);

  const handleEmotionSelect = (emotion: Emotion) => {
    setSelectedEmotion(emotion);
    const emotionMsgs = messages[emotion.id];
    const randomMsg = emotionMsgs[Math.floor(Math.random() * emotionMsgs.length)];
    setCurrentMessage(randomMsg);
    setIsBreathing(false);

    // Update history
    const newEntry = { emotion: `${emotion.emoji} ${emotion.label}`, time: new Date().toLocaleTimeString() };
    const updatedHistory = [newEntry, ...moodHistory].slice(0, 10);
    setMoodHistory(updatedHistory);
    localStorage.setItem('moodHistory', JSON.stringify(updatedHistory));

    // Auto-scroll to character area on mobile
    if (window.innerWidth < 1024) {
      characterAreaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const refreshMessage = () => {
    const emotionMsgs = messages[selectedEmotion.id];
    let nextMsg = emotionMsgs[Math.floor(Math.random() * emotionMsgs.length)];
    // Try to get a different message
    while (nextMsg === currentMessage && emotionMsgs.length > 1) {
      nextMsg = emotionMsgs[Math.floor(Math.random() * emotionMsgs.length)];
    }
    setCurrentMessage(nextMsg);
  };

  const toggleBreathing = () => {
    setIsBreathing(!isBreathing);
  };

  const bgGradient = useMemo(() => {
    if (isDarkMode) return 'from-slate-900 via-indigo-950 to-slate-900';
    
    switch (selectedEmotion.category) {
      case 'positive': return 'from-amber-50 via-orange-50 to-yellow-50';
      case 'negative': return 'from-indigo-50 via-slate-100 to-blue-50';
      case 'neutral': return 'from-emerald-50 via-teal-50 to-cyan-50';
      default: return 'from-slate-50 to-slate-100';
    }
  }, [selectedEmotion, isDarkMode]);

  return (
    <div className={`min-h-screen w-full transition-colors duration-700 bg-gradient-to-br ${bgGradient} overflow-x-hidden font-sans`}>
      {/* Background Decorative Shapes */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-20">
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
            x: [0, 50, 0],
            y: [0, -30, 0]
          }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute top-[-10%] left-[-5%] w-96 h-96 bg-indigo-300 rounded-full blur-3xl"
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.3, 1],
            rotate: [0, -45, 0],
            x: [0, -40, 0],
            y: [0, 60, 0]
          }}
          transition={{ duration: 25, repeat: Infinity }}
          className="absolute bottom-[-10%] right-[-5%] w-[30rem] h-[30rem] bg-pink-200 rounded-full blur-3xl"
        />
      </div>

      {/* Header Controls */}
      <header className="relative z-10 p-6 flex justify-between items-center max-w-6xl mx-auto">
        <motion.div 
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="flex items-center gap-2"
        >
          <span className={`text-2xl md:text-3xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-500 ${isDarkMode ? 'from-indigo-400 to-purple-300' : ''}`}>
            Compagno Emotivo
          </span>
        </motion.div>
        
        <div className="flex gap-3">
          <button 
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`p-3 rounded-2xl shadow-sm transition-all ${isDarkMode ? 'bg-slate-800 text-yellow-400' : 'bg-white text-indigo-600'}`}
          >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-6 pb-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        
        {/* Left Side: Emotion Grid */}
        <div className="flex flex-col space-y-6 order-2 lg:order-1">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <h2 className={`text-xl font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                How are you feeling right now?
              </h2>
              <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Select an emotion or use voice input.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <VoiceInput onEmotionSelect={handleEmotionSelect} isDarkMode={isDarkMode} />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setCurrentMessage('')}
                className={`p-2 rounded-full shadow-md transition-all ${
                  isDarkMode 
                    ? 'bg-slate-800 text-red-400 border border-red-500/30' 
                    : 'bg-white text-red-500 border-2 border-red-50'
                }`}
                title="Clear Text"
              >
                <Trash2 size={20} />
              </motion.button>
            </div>
          </div>
          
          <EmotionGrid onSelect={handleEmotionSelect} selectedId={selectedEmotion.id} />
        </div>

        {/* Right Side: Character & Message */}
        <div ref={characterAreaRef} className="flex flex-col items-center justify-center space-y-8 order-1 lg:order-2 scroll-mt-10">
          <div className="relative">
            <CartoonCharacter emotionId={selectedEmotion.id} isBreathing={isBreathing} />
            
            {/* Breathing Button for Stress/Anxiety */}
            {['stressed', 'anxious', 'angry', 'overwhelmed'].includes(selectedEmotion.id) && (
              <motion.button
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                whileHover={{ scale: 1.1 }}
                onClick={toggleBreathing}
                className="absolute -right-4 top-0 p-3 bg-teal-400 text-white rounded-full shadow-lg flex items-center gap-2 font-bold text-xs"
              >
                <Wind size={16} />
                {isBreathing ? 'STOP' : 'BREATHE'}
              </motion.button>
            )}
          </div>

          <MotivationBubble message={currentMessage} onRefresh={refreshMessage} />
        </div>
      </main>

      {/* History Sidebar */}
      <AnimatePresence>
        {showHistory && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHistory(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className={`fixed right-0 top-0 h-full w-80 z-50 p-8 shadow-2xl ${isDarkMode ? 'bg-slate-900 border-l border-slate-800' : 'bg-white'}`}
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>Mood History</h3>
                <button onClick={() => setShowHistory(false)} className="text-slate-400 hover:text-slate-600">
                  ✕
                </button>
              </div>
              
              <div className="space-y-4">
                {moodHistory.length === 0 ? (
                  <p className="text-slate-400 text-center py-10">No history yet. Start by picking an emotion!</p>
                ) : (
                  moodHistory.map((item, idx) => (
                    <motion.div 
                      initial={{ x: 20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: idx * 0.05 }}
                      key={idx} 
                      className={`p-4 rounded-2xl flex justify-between items-center ${isDarkMode ? 'bg-slate-800' : 'bg-slate-50'}`}
                    >
                      <span className={`font-medium ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>{item.emotion}</span>
                      <span className="text-xs text-slate-400">{item.time}</span>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Footer Info */}
      <footer className="fixed bottom-0 left-0 w-full p-4 text-center pointer-events-none">
        <p className={`text-[10px] uppercase tracking-[0.2em] font-bold ${isDarkMode ? 'text-slate-700' : 'text-slate-300'}`}>
          Powered by iniyan.talkies
        </p>
      </footer>
    </div>
  );
}
