import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, AlertCircle } from 'lucide-react';

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionResultList {
  [index: number]: SpeechRecognitionResult;
  length: number;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onstart: (event: Event) => void;
  onend: (event: Event) => void;
  onerror: (event: Event) => void;
  onresult: (event: SpeechRecognitionEvent) => void;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

interface VoiceInputProps {
  onSpeechResult: (text: string) => void;
  isListening: boolean;
  setIsListening: (listening: boolean) => void;
  className?: string;
}

const VoiceInput: React.FC<VoiceInputProps> = ({
  onSpeechResult,
  isListening,
  setIsListening,
  className = "",
}) => {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  
  useEffect(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setErrorMessage('Speech recognition is not supported in this browser.');
      return;
    }
    
    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognitionAPI();
    
    const recognition = recognitionRef.current;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    
    recognition.onstart = () => {
      setIsListening(true);
    };
    
    recognition.onend = () => {
      setIsListening(false);
    };
    
    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = Array.from(event.results)
        .map((result: SpeechRecognitionResult) => result[0])
        .map((result) => result.transcript)
        .join('');
      
      if (event.results[0].isFinal) {
        onSpeechResult(transcript);
      }
    };
    
    recognition.onerror = (event: Event) => {
      console.error('Speech recognition error', event);
      setErrorMessage('Error with speech recognition. Please try again.');
      setIsListening(false);
    };
    
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [onSpeechResult, setIsListening]);
  
  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setErrorMessage(null);
      try {
        recognitionRef.current?.start();
      } catch (error) {
        console.error('Failed to start speech recognition', error);
        setErrorMessage('Failed to start speech recognition. Please try again.');
      }
    }
  };
  
  return (
    <div className={`${className}`}>
      <button
        className={`
          w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300
          ${isListening 
            ? 'bg-primary text-white scale-110 shadow-lg animate-pulse-soft' 
            : 'glass-button hover:bg-white/80 dark:hover:bg-black/40'
          }
        `}
        onClick={toggleListening}
        disabled={!!errorMessage && !isListening}
        aria-label={isListening ? 'Stop listening' : 'Start voice input'}
      >
        {isListening ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
      </button>
      
      {errorMessage && (
        <div className="mt-2 text-xs text-red-600 flex items-center gap-1">
          <AlertCircle className="h-3 w-3" />
          <span>{errorMessage}</span>
        </div>
      )}
      
      {isListening && (
        <div className="mt-2 text-xs text-primary animate-pulse-soft flex justify-center">
          Listening...
        </div>
      )}
    </div>
  );
};

export default VoiceInput;
