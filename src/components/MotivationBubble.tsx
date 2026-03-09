import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { Languages, Loader2, Copy, Check } from 'lucide-react';

interface MotivationBubbleProps {
  message: string;
  onRefresh: () => void;
}

export const MotivationBubble: React.FC<MotivationBubbleProps> = ({ message, onRefresh }) => {
  const [translatedMessage, setTranslatedMessage] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  // Reset translation when message changes
  useEffect(() => {
    setTranslatedMessage(null);
    setIsTranslating(false);
    setIsCopied(false);
  }, [message]);

  const translateToTamil = async () => {
    if (isTranslating) return;
    setIsTranslating(true);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Translate the following motivational quote into Tamil. Provide ONLY the Tamil translation, no English or extra text: "${message}"`,
      });
      
      if (response.text) {
        setTranslatedMessage(response.text.trim());
      }
    } catch (error) {
      console.error("Translation error:", error);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleCopy = async () => {
    let textToCopy = `English: ${message}`;
    if (translatedMessage) {
      textToCopy += `\nTamil: ${translatedMessage}`;
    }
    
    try {
      await navigator.clipboard.writeText(textToCopy);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <div className="relative flex flex-col items-center max-w-md w-full px-4">
      <AnimatePresence mode="wait">
        {message ? (
          <motion.div
            key={message}
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="relative bg-white p-6 rounded-[2.5rem] shadow-xl border-4 border-indigo-100 text-center w-full"
          >
            <div className="space-y-4">
              <p className="text-lg md:text-xl font-medium text-slate-700 leading-relaxed italic">
                "{message}"
              </p>
              
              {translatedMessage && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="pt-4 border-t border-indigo-50"
                >
                  <p className="text-lg md:text-xl font-medium text-indigo-600 leading-relaxed">
                    "{translatedMessage}"
                  </p>
                </motion.div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="p-10 text-slate-400 font-medium italic text-center"
          >
            Pick an emotion to see a message...
          </motion.div>
        )}
      </AnimatePresence>

      {message && (
        <div className="flex flex-wrap justify-center gap-3 mt-8">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onRefresh}
            className="px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white font-bold rounded-full shadow-lg transition-colors flex items-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/></svg>
            Motivate Me Again
          </motion.button>

          {!translatedMessage && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={translateToTamil}
              disabled={isTranslating}
              className="px-6 py-3 bg-teal-500 hover:bg-teal-600 disabled:bg-teal-300 text-white font-bold rounded-full shadow-lg transition-colors flex items-center gap-2"
            >
              {isTranslating ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <Languages size={20} />
              )}
              {isTranslating ? 'Translating...' : 'Translate to Tamil'}
            </motion.button>
          )}

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleCopy}
            className={`px-6 py-3 ${isCopied ? 'bg-emerald-500' : 'bg-orange-500 hover:bg-orange-600'} text-white font-bold rounded-full shadow-lg transition-all flex items-center gap-2`}
          >
            {isCopied ? <Check size={20} /> : <Copy size={20} />}
            {isCopied ? 'Copied!' : 'Copy'}
          </motion.button>
        </div>
      )}
    </div>
  );
};
