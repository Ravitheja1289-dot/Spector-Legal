'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

interface CollapsibleCardProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

export default function CollapsibleCard({ title, icon, children, defaultOpen = false }: CollapsibleCardProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [height, setHeight] = useState<number | undefined>(defaultOpen ? undefined : 0);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setHeight(contentRef.current?.scrollHeight);
    } else {
      setHeight(0);
    }
  }, [isOpen]);

  return (
    <section className="bg-muted border border-border rounded-xl overflow-hidden h-fit">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-4 bg-background cursor-pointer flex items-center justify-between hover:bg-secondary transition-colors border-b border-border"
      >
        <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
          {icon}
          {title}
        </h2>
        <ChevronDown 
          className={`w-4 h-4 text-muted-foreground transition-transform duration-300 ease-in-out ${isOpen ? 'rotate-180' : 'rotate-0'}`} 
        />
      </button>
      <div 
        className="transition-[height] duration-300 ease-in-out overflow-hidden"
        style={{ height: height !== undefined ? height : 'auto' }}
      >
        <div ref={contentRef}>
          {children}
        </div>
      </div>
    </section>
  );
}
