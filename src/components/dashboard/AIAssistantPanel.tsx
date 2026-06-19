'use client';

import { useState, useRef, useEffect } from 'react';
import { Bot, Send, User, Sparkles, AlertCircle, X } from 'lucide-react';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
};

export default function AIAssistantPanel() {
  const [isOpen, setIsOpen] = useState(true);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'I am Specter. How can I assist you with your legal matters today?'
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    // Simulate AI response for now (to be connected to real API later)
    setTimeout(() => {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm currently operating in a global context. Please navigate to a specific Matter or Document to ask contextual questions."
      }]);
      setIsTyping(false);
    }, 1500);
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-[#F97316] rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(249,115,22,0.3)] hover:scale-105 transition-transform"
      >
        <Sparkles className="w-6 h-6 text-white" />
      </button>
    );
  }

  return (
    <aside className="w-80 bg-[#0A0A0A] border-l border-[#1F1F1F] flex flex-col h-screen sticky top-0 shrink-0 shadow-2xl">
      {/* Header */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-[#1F1F1F] bg-[#050505]">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#F97316]" />
          <h2 className="text-[#FFFFFF] text-sm font-semibold tracking-wide">Specter AI</h2>
        </div>
        <button onClick={() => setIsOpen(false)} className="text-[#A1A1AA] hover:text-white transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
              msg.role === 'user' ? 'bg-[#27272A] text-white' : 'bg-[#F97316]/20 text-[#F97316] border border-[#F97316]/30'
            }`}>
              {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>
            <div className={`p-3 rounded-lg text-sm leading-relaxed max-w-[85%] ${
              msg.role === 'user' 
                ? 'bg-[#27272A] text-white rounded-tr-none' 
                : 'bg-[#18181B] text-[#E4E4E7] rounded-tl-none border border-[#27272A]'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex gap-3 flex-row">
            <div className="w-8 h-8 rounded-full bg-[#F97316]/20 text-[#F97316] border border-[#F97316]/30 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-[#18181B] border border-[#27272A] rounded-lg rounded-tl-none p-4 flex gap-1 items-center">
              <div className="w-1.5 h-1.5 bg-[#F97316] rounded-full animate-bounce [animation-delay:-0.3s]"></div>
              <div className="w-1.5 h-1.5 bg-[#F97316] rounded-full animate-bounce [animation-delay:-0.15s]"></div>
              <div className="w-1.5 h-1.5 bg-[#F97316] rounded-full animate-bounce"></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-[#1F1F1F] bg-[#050505]">
        <form onSubmit={handleSubmit} className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Specter anything..."
            className="w-full bg-[#18181B] border border-[#27272A] text-white text-sm rounded-xl pl-4 pr-12 py-3 focus:outline-none focus:border-[#F97316]/50 focus:ring-1 focus:ring-[#F97316]/50 transition-all placeholder-[#71717A]"
          />
          <button 
            type="submit"
            disabled={!input.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#F97316] hover:bg-[#F97316]/10 rounded-lg disabled:opacity-50 disabled:hover:bg-transparent transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
        <div className="mt-3 flex items-center gap-1.5 text-[10px] text-[#71717A] justify-center uppercase tracking-wider font-semibold">
          <AlertCircle className="w-3 h-3" />
          AI can make mistakes. Verify important information.
        </div>
      </div>
    </aside>
  );
}
