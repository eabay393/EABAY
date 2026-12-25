import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, Send, X, Bot, User, Utensils, Globe, 
  HelpCircle, RefreshCw, ChevronRight, MessageSquare, ShieldCheck, Heart 
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { getAuthHeaders } from '../../lib/authHeaders';

interface Message {
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
  suggestions?: string[];
}

export const GeminiAssistantModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  initialTopic?: string;
}> = ({ isOpen, onClose, initialTopic }) => {
  const { language, setActiveTab } = useAppStore();
  const isAmharic = language === 'am';
  const greetingText = isAmharic 
    ? 'ሰላም! እኔ የኢአባይ ጂሚኒ (Gemini) አጋዥ ነኝ። ዛሬ እንዴት ልረዳዎ እችላለሁ? ትክክለኛ የኢትዮጵያ እና የደቡብ አፍሪካ ምግቦችን ማግኘት፣ ስለ ትዕዛዞች መጠየቅ ወይም ስለ ክፍያ ዘዴዎች ማብራራት እችላለሁ!'
    : `Hello! I am your EABAY AI Assistant powered by Google Gemini. How can I help you today? I can find authentic Ethiopian & South African dishes, answer questions about orders, recommend language teachers, or explain pre-launch direct transfer & Cash on Delivery checkout!`;

  const defaultSuggestions = isAmharic ? [
    'ከፍተኛ የኢትዮጵያ ምግቦችን ጠቁመኝ',
    'ምን ዓይነት የደቡብ አፍሪካ ምግቦች ማዘዝ እችላለሁ?',
    'የባንክ ዝውውር እና በቦታው ክፍያ እንዴት ይሰራል?',
    'የአማርኛ ወይም የዙሉ አስተማሪ ለማግኘት እርዳኝ'
  ] : [
    'Recommend top Ethiopian dishes',
    'What South African foods can I order?',
    'How does Direct Bank Transfer & COD work?',
    'Help me find an Amharic or Zulu teacher'
  ];

  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text: greetingText,
      timestamp: Date.now(),
      suggestions: defaultSuggestions
    }
  ]);
  const [inputText, setInputText] = useState(initialTopic || '');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      text,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const headers = await getAuthHeaders();
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          message: text,
          userLanguage: language,
          history: messages.slice(-4).map(m => ({ role: m.role, text: m.text }))
        })
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const errMsg =
          response.status === 401
            ? 'Please sign in to your EABAY account to use the AI Assistant.'
            : data?.error || 'AI service is temporarily unavailable.';
        setMessages(prev => [
          ...prev,
          {
            role: 'assistant',
            text: errMsg,
            timestamp: Date.now()
          }
        ]);
        return;
      }

      const replyText = data.reply || "I'm here to help you navigate EABAY!";

      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          text: replyText,
          timestamp: Date.now()
        }
      ]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          text: "I couldn't reach the AI server right now. For urgent help, reach out on WhatsApp @eabay12!",
          timestamp: Date.now()
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
      <div className="w-full max-w-xl bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[600px] max-h-[90vh] border border-slate-200">
        
        {/* HEADER */}
        <div className="px-5 py-4 bg-gradient-to-r from-emerald-900 via-[#0F172A] to-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 to-emerald-400 flex items-center justify-center text-slate-950 shadow-md">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-sm tracking-tight">EABAY Gemini AI Assistant</h3>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-400/30">
                  gemini-4-hydrogen
                </span>
              </div>
              <p className="text-[11px] text-slate-300">Intelligent marketplace, food, & language advisor</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* CHAT BODY */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-7 h-7 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0 shadow-xs mt-1">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-emerald-600 text-white rounded-tr-none shadow-xs'
                  : 'bg-white text-slate-800 rounded-tl-none border border-slate-200/80 shadow-xs'
              }`} style={{ fontFamily: 'Noto Sans Ethiopic, Plus Jakarta Sans, sans-serif' }}>
                <p className="whitespace-pre-line">{msg.text}</p>
                
                {/* Suggestions Pills */}
                {msg.suggestions && msg.suggestions.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap gap-1.5">
                    {msg.suggestions.map((sug, sIdx) => (
                      <button
                        key={sIdx}
                        onClick={() => handleSendMessage(sug)}
                        className="px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 text-[11px] font-medium text-slate-700 transition-colors border border-slate-200 text-left cursor-pointer"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {msg.role === 'user' && (
                <div className="w-7 h-7 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-xs mt-1">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-3 items-center text-slate-400 text-xs italic">
              <div className="w-7 h-7 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 animate-spin" />
              </div>
              <div className="px-4 py-2 bg-white rounded-2xl border border-slate-200 flex items-center gap-1.5 shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:0.4s]"></span>
                <span className="text-slate-500 text-[11px] ml-1">Gemini is thinking...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* FOOTER INPUT */}
        <div className="p-3 bg-white border-t border-slate-200 shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={isAmharic ? 'ስለ ምግብ፣ አስተማሪዎች፣ ክፍያዎች ወይም ትዕዛዞች ይጠይቁ...' : 'Ask anything about food, teachers, payments, or orders...'}
              className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-100/80 focus:bg-white rounded-2xl border border-slate-200 focus:border-emerald-500 focus:outline-hidden text-xs text-slate-900 transition-all"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isLoading}
              className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isAmharic ? 'ጠይቅ' : 'Ask'}</span>
            </button>
          </form>
          <div className="flex items-center justify-between mt-2 px-1 text-[10px] text-slate-400">
            <span>Powered by official Gemini 4 Hydrogen SDK</span>
            <span>WhatsApp Support: @eabay12</span>
          </div>
        </div>

      </div>
    </div>
  );
};
