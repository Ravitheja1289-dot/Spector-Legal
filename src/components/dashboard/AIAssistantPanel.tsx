'use client';

import { useState, useRef, useEffect } from 'react';
import { Bot, Send, User, Sparkles, AlertCircle, X, FileText } from 'lucide-react';
import { useParams, useSearchParams, usePathname, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { getLimit, isLimitReached } from '@/utils/limits';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
};

export default function AIAssistantPanel() {
  const params = useParams();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const matterId = params?.id as string | undefined;
  const chatDocId = searchParams?.get('chat');
  const chatDocName = searchParams?.get('docName');
  const chatQ = searchParams?.get('chatq');

  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    if (chatDocId) {
      setIsOpen(true);
    }
  }, [chatDocId]);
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
  const panelRef = useRef<HTMLElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const [chatUsage, setChatUsage] = useState<{ count: number; limit: number | 'Unlimited'; tier: string }>({ count: 0, limit: 10, tier: 'free' });

  useEffect(() => {
    const fetchUsage = async () => {
      try {
        const { createClient } = await import('@/utils/supabase/client');
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        
        const { data: orgMember } = await supabase.from('organization_members').select('organization_id').eq('user_id', user.id).single();
        if (!orgMember || !orgMember.organization_id) return;
        const orgId = orgMember.organization_id;
        
        const { data: subData } = await supabase.from('subscriptions').select('tier').eq('organization_id', orgId).single();
        const tier = subData?.tier || 'free';
        
        const { data: usageData } = await supabase.from('organization_usage').select('chat_messages_count, last_reset_date').eq('organization_id', orgId).single();
        
        let count = usageData?.chat_messages_count || 0;
        const lastResetStr = usageData?.last_reset_date;
        if (lastResetStr) {
          const lastReset = new Date(lastResetStr);
          const now = new Date();
          if (lastReset.getMonth() !== now.getMonth() || lastReset.getFullYear() !== now.getFullYear()) {
            count = 0;
          }
        }
        
        const limit = getLimit(tier, 'chat');
        setChatUsage({
          count,
          limit,
          tier
        });
      } catch (e) {
        console.error('Failed to fetch chat usage', e);
      }
    };
    fetchUsage();
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;
    
    if (chatUsage.limit !== 'Unlimited' && chatUsage.count >= (chatUsage.limit as number)) {
      toast.error(`Limit Reached: You have used ${chatUsage.count} out of ${chatUsage.limit} messages. Please upgrade to chat more.`);
      return;
    }

    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: text };
    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);

    if (!matterId && !chatDocId) {
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: "I'm currently operating in a global context. Please navigate to a specific Case or Document to ask contextual questions."
        }]);
        setIsTyping(false);
      }, 1000);
      return;
    }

    try {
      const bodyPayload: any = { question: text };
      if (matterId) bodyPayload.matter_id = matterId;
      if (chatDocId) bodyPayload.document_id = chatDocId;

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${apiUrl}/api/v1/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload)
      });

      if (!res.ok) {
        throw new Error('Failed to get response');
      }

      const data = await res.json();
      
      let finalContent = data.answer;
      if (data.sources && data.sources.length > 0) {
        finalContent += '\n\n**Sources:**\n' + data.sources.map((s: any) => `- ${s.document_name}`).join('\n');
      }

      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: finalContent
      }]);
      if (chatUsage.limit !== 'Unlimited') {
        setChatUsage(prev => ({ ...prev, count: prev.count + 1 }));
      }
      
      // Refresh server components to update the global UsageProgress bar dynamically
      router.refresh();
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: "I'm sorry, I encountered an error while trying to answer your question."
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const currentInput = input;
    setInput('');
    await sendMessage(currentInput);
  };

  useEffect(() => {
    if (chatQ) {
      setIsOpen(true);
      setInput(chatQ);
      
      const newSearchParams = new URLSearchParams(searchParams?.toString() || '');
      newSearchParams.delete('chatq');
      const searchStr = newSearchParams.toString();
      const newUrl = searchStr ? `${pathname}?${searchStr}` : pathname;
      
      router.replace(newUrl, { scroll: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatQ]);

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 w-14 h-14 bg-primary rounded-full flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.15)] hover:scale-105 z-[50] transition-all duration-400 cubic-bezier(0.16, 1, 0.3, 1) ${
          isOpen ? 'opacity-0 scale-90 pointer-events-none' : 'opacity-100 scale-100 pointer-events-auto'
        }`}
      >
        <Sparkles className="w-6 h-6 text-primary-foreground" />
      </button>

      <aside 
        ref={panelRef}
        className={`fixed bottom-24 right-4 md:right-6 w-[calc(100vw-2rem)] md:w-96 h-[600px] max-h-[80vh] bg-muted border border-input rounded-2xl flex flex-col shadow-2xl z-[60] overflow-hidden transition-all duration-400 ease-out origin-bottom-right ${
          isOpen ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto' : 'opacity-0 scale-95 translate-y-8 pointer-events-none'
        }`}
      >
      {/* Header */}
      <div className="h-14 flex items-center justify-between px-5 border-b border-border bg-background">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary" />
          <h2 className="text-foreground text-[13px] font-semibold tracking-wide">Specter AI</h2>
          {chatUsage.limit !== 'Unlimited' && (
            <span className={`ml-2 px-2 py-0.5 rounded-full text-[10px] font-medium border ${chatUsage.count >= (chatUsage.limit as number) ? 'bg-red-500/10 text-red-500 border-red-500/20' : 'bg-muted text-muted-foreground border-input'}`}>
              {chatUsage.count}/{chatUsage.limit} msgs
            </span>
          )}
        </div>
        <button onClick={() => setIsOpen(false)} className="text-muted-foreground hover:text-primary transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
              msg.role === 'user' ? 'bg-[#D1D5DB] text-foreground' : 'bg-muted text-primary border border-input'
            }`}>
              {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>
            <div className={`p-3 rounded-lg text-sm leading-relaxed max-w-[85%] ${
              msg.role === 'user' 
                ? 'bg-primary text-primary-foreground rounded-tr-none' 
                : 'bg-background text-muted-foreground rounded-tl-none border border-border'
            }`}>
              <div className="whitespace-pre-wrap">{msg.content}</div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex gap-3 flex-row">
            <div className="w-8 h-8 rounded-full bg-muted text-primary border border-input flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-background border border-border rounded-lg rounded-tl-none p-4 flex gap-1 items-center">
              <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]"></div>
              <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]"></div>
              <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-border bg-background">
        {chatDocId && (
          <div className="mb-3 px-3 py-2 bg-muted border border-input rounded-lg flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 overflow-hidden">
              <FileText className="w-3.5 h-3.5 text-primary shrink-0" />
              <span className="text-xs font-medium text-primary truncate">
                Chatting with: {chatDocName || 'Document'}
              </span>
            </div>
            <button 
              onClick={() => router.push(pathname)}
              className="p-1 hover:bg-muted rounded-md text-primary shrink-0 transition-colors"
              title="Clear Document Context"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
        <form onSubmit={handleSubmit} className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Specter anything..."
            className="w-full bg-background border border-input text-foreground text-sm rounded-xl pl-4 pr-12 py-3 focus:outline-none focus:border-ring focus:ring-1 focus:ring-ring transition-all placeholder-[#9CA3AF]"
          />
          <button 
            type="submit"
            disabled={!input.trim() || (chatUsage.limit !== 'Unlimited' && chatUsage.count >= (chatUsage.limit as number))}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-primary hover:bg-muted rounded-lg disabled:opacity-50 disabled:hover:bg-transparent transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
        <div className="mt-3 flex items-center gap-1.5 text-[10px] text-muted-foreground justify-center uppercase tracking-wider font-semibold">
          <AlertCircle className="w-3 h-3" />
          AI can make mistakes. Verify important information.
        </div>
      </div>
    </aside>
    </>
  );
}
