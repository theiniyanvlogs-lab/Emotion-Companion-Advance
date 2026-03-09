import React, { useState, useEffect, useCallback } from 'react';
import { Mic, MicOff, Loader2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { Emotion, emotions } from '../data/emotions';

interface VoiceInputProps {
  onEmotionSelect: (emotion: Emotion) => void;
  isDarkMode: boolean;
}

// Check for browser support
const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

export const VoiceInput: React.FC<VoiceInputProps> = ({ onEmotionSelect, isDarkMode }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recognition, setRecognition] = useState<any>(null);
  const [lang, setLang] = useState<'en-US' | 'ta-IN'>('en-US');

  useEffect(() => {
    if (SpeechRecognition) {
      const recognitionInstance = new SpeechRecognition();
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = false;
      recognitionInstance.lang = lang;

      recognitionInstance.onstart = () => {
        setIsListening(true);
        setError(null);
        setTranscript('');
      };

      recognitionInstance.onresult = (event: any) => {
        const currentTranscript = event.results[0][0].transcript;
        setTranscript(currentTranscript);
        processTranscript(currentTranscript);
      };

      recognitionInstance.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        if (event.error === 'not-allowed') {
          setError('Microphone access denied. Please enable it in your browser settings.');
        } else {
          setError(`Error: ${event.error}`);
        }
        setIsListening(false);
      };

      recognitionInstance.onend = () => {
        setIsListening(false);
      };

      setRecognition(recognitionInstance);
    } else {
      setError('Speech recognition not supported in this browser.');
    }
  }, [lang]);

  const processTranscript = async (text: string) => {
    setIsProcessing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      
      // Create a list of emotion labels for the prompt
      const emotionLabels = emotions.map(e => `${e.label} (${e.tamilLabel})`).join(', ');
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `The user said: "${text}". 
        Based on this input, identify the most likely emotion from the following list: [${emotionLabels}].
        Return ONLY the English label of the emotion from the list. If no clear match, return "Happy".`,
      });

      const matchedLabel = response.text.trim();
      const matchedEmotion = emotions.find(e => 
        e.label.toLowerCase() === matchedLabel.toLowerCase() || 
        matchedLabel.toLowerCase().includes(e.label.toLowerCase())
      );

      if (matchedEmotion) {
        onEmotionSelect(matchedEmotion);
      } else {
        // Fallback: try to find any emotion label in the AI response
        const fallbackMatch = emotions.find(e => matchedLabel.toLowerCase().includes(e.label.toLowerCase()));
        if (fallbackMatch) {
          onEmotionSelect(fallbackMatch);
        }
      }
    } catch (err) {
      console.error('Error processing transcript:', err);
      setError('Failed to identify emotion. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const toggleListening = () => {
    if (!recognition) return;

    if (isListening) {
      recognition.stop();
    } else {
      recognition.start();
    }
  };

  return (
    <div className="flex flex-col items-center md:items-end gap-2">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1 bg-white/50 dark:bg-slate-800/50 p-1 rounded-full border border-indigo-100 dark:border-indigo-900/30">
          <button 
            onClick={() => setLang('en-US')}
            className={`px-2 py-1 rounded-full text-[9px] font-bold transition-all ${lang === 'en-US' ? 'bg-indigo-500 text-white shadow-sm' : 'text-slate-400'}`}
          >
            EN
          </button>
          <button 
            onClick={() => setLang('ta-IN')}
            className={`px-2 py-1 rounded-full text-[9px] font-bold transition-all ${lang === 'ta-IN' ? 'bg-indigo-500 text-white shadow-sm' : 'text-slate-400'}`}
          >
            TA
          </button>
        </div>

        <div className="relative">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleListening}
            disabled={isProcessing}
            className={`relative group flex items-center gap-2 px-4 py-2 rounded-full font-bold shadow-md transition-all text-sm ${
              isListening 
                ? 'bg-red-500 text-white animate-pulse' 
                : isDarkMode 
                  ? 'bg-slate-800 text-indigo-400 border border-indigo-500/30' 
                  : 'bg-white text-indigo-600 border-2 border-indigo-100'
            }`}
          >
            {isListening ? (
              <MicOff size={16} />
            ) : isProcessing ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Mic size={16} />
            )}
            <span>{isListening ? 'Listening...' : isProcessing ? 'Processing...' : 'Voice Input'}</span>
            
            {isListening && (
              <span className="absolute -top-1 -right-1 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
            )}
          </motion.button>

          <AnimatePresence>
            {(transcript || error) && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 10 }}
                className={`absolute top-full right-0 mt-2 z-50 text-xs font-medium px-3 py-1.5 rounded-xl text-center whitespace-nowrap shadow-xl ${
                  error 
                    ? 'bg-red-50 text-red-600 border border-red-100' 
                    : isDarkMode ? 'bg-slate-800 text-slate-300 border border-slate-700' : 'bg-white text-indigo-700 border border-indigo-100'
                }`}
              >
                {error ? (
                  <div className="flex items-center gap-1.5 justify-center">
                    <AlertCircle size={12} />
                    {error}
                  </div>
                ) : (
                  <p className="italic">"{transcript}"</p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
