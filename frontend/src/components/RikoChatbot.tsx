import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Sparkles, RefreshCw, User } from 'lucide-react';
import { Language } from '../types';

interface Message {
  id: string;
  sender: 'riko' | 'user';
  text: string;
  timestamp: string;
}

interface RikoChatbotProps {
  lang: Language;
  currentCrop?: string;
  currentDisease?: string;
}

export const RikoChatbot: React.FC<RikoChatbotProps> = ({
  lang,
  currentCrop = 'Tomato',
  currentDisease = 'Early Blight',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'riko',
      text: lang === 'ta' 
        ? '👋 **வணக்கம்! நான் Riko, உங்கள் CropGuard AI வேளாண்மை உதவியாளர்.**\n\nபயிர் நோய்கள், வானிலை அபாயம், அல்லது மருந்து அளவுகள் பற்றி என்னிடம் கேட்கலாம்!'
        : lang === 'te'
        ? '👋 **నమస్కారం! నేను Riko, మీ CropGuard AI వ్యవసాయ సహాయకుడిని.**\n\nపంట వ్యాధులు, వాతావరణ ప్రమాదం, లేదా మందుల పరిమాణం గురించి నన్ను అడగవచ్చు!'
        : '👋 **Hello! I am Riko, your CropGuard AI Agricultural Assistant.**\n\nAsk me anything about crop diseases, weather risks, soil moisture, or safe dosage planning!',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      inputRef.current?.focus();
    }
  }, [messages, isOpen]);

  // Accessibility: Close dialog on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputValue.trim();
    if (!query) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputValue('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/chat/riko', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          language: lang,
          context: {
            crop: currentCrop,
            disease: currentDisease,
            location: 'Ranipet, Tamil Nadu',
          },
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const rikoMsg: Message = {
          id: (Date.now() + 1).toString(),
          sender: 'riko',
          text: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, rikoMsg]);
        if (data.suggestions) setSuggestions(data.suggestions);
      } else {
        throw new Error('Failed to reach Riko service');
      }
    } catch (err) {
      console.error('Riko chat error:', err);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'riko',
        text: '⚠️ Sorry, I am temporarily having trouble accessing live farm data. Please check back shortly!',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: Date.now().toString(),
        sender: 'riko',
        text: 'Chat history cleared. How else can Riko assist your farm today?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          aria-label="Open Riko Agricultural AI Assistant"
          aria-expanded={false}
          className="relative group bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-600 hover:from-emerald-400 hover:to-green-500 text-white p-3.5 sm:p-4 rounded-full shadow-2xl shadow-emerald-900/60 border border-emerald-400/40 flex items-center gap-2.5 transition-all hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 min-h-[44px]"
        >
          <div className="relative">
            <Bot className="w-6 h-6 animate-pulse motion-reduce:animate-none" aria-hidden="true" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-300 rounded-full border-2 border-slate-900" aria-hidden="true" />
          </div>
          <span className="font-extrabold text-sm tracking-wide hidden sm:inline pr-1">Ask Riko</span>
        </button>
      )}

      {/* Riko Chat Modal Window */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="riko-modal-title"
          className="w-[92vw] sm:w-[400px] h-[540px] max-h-[85vh] bg-slate-900/95 backdrop-blur-xl border border-emerald-500/40 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300"
        >
          
          {/* Header Bar */}
          <div className="bg-slate-950/80 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative p-2 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl text-white shadow-md">
                <Bot className="w-5 h-5" aria-hidden="true" />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-slate-950" aria-hidden="true" />
              </div>
              <div>
                <h2 id="riko-modal-title" className="font-black text-sm text-white flex items-center gap-1.5">
                  <span>Riko</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    AI Assistant
                  </span>
                </h2>
                <p className="text-[11px] text-slate-400">CropGuard Agronomic Decision Advisor</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={clearChat}
                aria-label="Clear chat history"
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 min-h-[44px] min-w-[44px] flex items-center justify-center"
                title="Clear Chat History"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                aria-label="Close Riko Assistant"
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 min-h-[44px] min-w-[44px] flex items-center justify-center"
                title="Close Riko Assistant"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Messages Area with aria-live="polite" */}
          <div
            aria-live="polite"
            aria-label="Chat messages"
            className="flex-1 p-4 overflow-y-auto space-y-3.5 text-xs text-slate-200 scrollbar-thin scrollbar-thumb-slate-800"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'riko' && (
                  <div className="w-7 h-7 rounded-xl bg-emerald-600/30 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" aria-hidden="true" />
                  </div>
                )}

                <div
                  className={`max-w-[82%] p-3 rounded-2xl leading-relaxed whitespace-pre-wrap ${
                    msg.sender === 'user'
                      ? 'bg-emerald-600 text-white rounded-br-none shadow-md font-medium'
                      : 'bg-slate-950/90 text-slate-200 border border-slate-800 rounded-bl-none shadow-inner'
                  }`}
                >
                  <p>{msg.text}</p>
                  <span className={`text-[9px] mt-1.5 block text-right font-mono ${
                    msg.sender === 'user' ? 'text-emerald-200' : 'text-slate-500'
                  }`}>
                    {msg.timestamp}
                  </span>
                </div>

                {msg.sender === 'user' && (
                  <div className="w-7 h-7 rounded-xl bg-slate-800 text-slate-300 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4" aria-hidden="true" />
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-2.5 justify-start" aria-label="Riko is typing">
                <div className="w-7 h-7 rounded-xl bg-emerald-600/30 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 animate-spin" aria-hidden="true" />
                </div>
                <div className="p-3 bg-slate-950/90 border border-slate-800 rounded-2xl rounded-bl-none text-slate-400 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" />
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestion Chips */}
          {suggestions.length > 0 && (
            <div className="px-3 py-1.5 bg-slate-950/40 border-t border-slate-800/80 flex items-center gap-1.5 overflow-x-auto scrollbar-none" aria-label="Suggested questions">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
              {suggestions.map((sug, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(sug)}
                  aria-label={`Ask suggestion: ${sug}`}
                  className="px-3 py-1.5 rounded-full bg-slate-800/80 hover:bg-slate-700 text-[10px] text-emerald-300 whitespace-nowrap border border-slate-700/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 min-h-[36px]"
                >
                  {sug}
                </button>
              ))}
            </div>
          )}

          {/* Input Area */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-slate-950 border-t border-slate-800 flex items-center gap-2"
          >
            <label htmlFor="riko-input-field" className="sr-only">
              Ask Riko a question
            </label>
            <input
              id="riko-input-field"
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={
                lang === 'ta' 
                  ? 'Rikoவிடம் கேளுங்கள்...' 
                  : lang === 'te' 
                  ? 'Rikoను అడగండి...' 
                  : 'Ask Riko anything about your crops...'
              }
              className="flex-1 bg-slate-900 text-white border border-slate-700/80 rounded-xl px-3 py-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 min-h-[44px]"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isTyping}
              aria-label="Send message to Riko"
              className="p-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl transition-all shadow-md shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 min-h-[44px] min-w-[44px] flex items-center justify-center"
              title="Send Message"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>

        </div>
      )}

    </div>
  );
};
