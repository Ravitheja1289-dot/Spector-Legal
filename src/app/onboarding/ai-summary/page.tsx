"use client";

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { UserProfile } from '@/components/UserProfile';
import { createClient } from '@/utils/supabase/client';

interface AISummaryData {
  executiveSummary: string;
  metrics: { parties: number; dates: number; references: number; risks: number; sections: number; };
  parties: string[];
  timeline: { date: string; event: string }[];
  risks: string[];
  questions: string[];
}

function AISummaryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const matterId = searchParams.get('matterId');
  const [data, setData] = useState<AISummaryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [questionInput, setQuestionInput] = useState('');
  const supabase = createClient();

  useEffect(() => {
    if (!matterId) {
      setLoading(false);
      return;
    }

    const fetchSummary = async () => {
      try {
        const { data: summaryRecord, error } = await supabase
          .from('matter_summaries')
          .select('*')
          .eq('matter_id', matterId)
          .single();

        if (error) {
          console.error("Error fetching summary:", error);
          return;
        }

        if (summaryRecord) {
          // Parse timeline dates
          const parsedTimeline = (summaryRecord.important_dates || []).map((d: string) => {
            const parts = d.split(':');
            if (parts.length >= 2) {
              return { date: parts[0].trim(), event: parts.slice(1).join(':').trim() };
            }
            return { date: 'Unknown', event: d };
          });

          setData({
            executiveSummary: summaryRecord.executive_summary || '',
            metrics: {
              parties: (summaryRecord.parties || []).length,
              dates: (summaryRecord.important_dates || []).length,
              references: (summaryRecord.legal_references || []).length,
              risks: (summaryRecord.risks || []).length,
              sections: 5
            },
            parties: summaryRecord.parties || [],
            timeline: parsedTimeline,
            risks: summaryRecord.risks || [],
            questions: summaryRecord.suggested_questions || []
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchSummary();
  }, [matterId, supabase]);

  if (loading || !data) {
    return (
      <div className="min-h-screen w-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-border border-t-[#111111] animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-screen overflow-x-hidden bg-background text-foreground font-sans selection:bg-black/10 selection:text-foreground pb-24 relative">
      <UserProfile />
      
      {/* Background glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[500px] bg-gradient-to-b from-black/[0.02] to-transparent pointer-events-none rounded-b-full"></div>

      <div className="max-w-4xl w-full mx-auto px-6 pt-16 relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-1000">
        
        {/* HEADER */}
        <div className="mb-12 text-center md:text-left flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border pb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary border border-border text-primary text-[10px] font-semibold uppercase tracking-widest mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
              AI Generated Analysis
            </div>
            <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-foreground mb-3">Case Summary</h1>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-sm text-muted-foreground">
              <span className="text-foreground font-medium">Employment Agreement Dispute</span>
              <span className="w-1 h-1 rounded-full bg-[#D1D5DB]"></span>
              <span>ABC Holdings</span>
              <span className="w-1 h-1 rounded-full bg-[#D1D5DB]"></span>
              <span>Litigation</span>
            </div>
          </div>
          
          <div className="text-sm text-muted-foreground font-medium bg-muted border border-border px-4 py-2 rounded-lg">
            Generated just now
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* MAIN COLUMN */}
          <div className="lg:col-span-2 space-y-12">
            
            {/* Executive Summary */}
            <section>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4 flex items-center gap-2">
                <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                Executive Summary
              </h2>
              <div className="bg-muted border border-border rounded-2xl p-6 md:p-8 relative overflow-hidden group hover:border-ring transition-colors">
                <div className="absolute top-0 left-0 w-1 h-full bg-primary/30 group-hover:bg-primary transition-colors"></div>
                <div className="prose max-w-none text-muted-foreground text-base leading-relaxed whitespace-pre-wrap">
                  {data.executiveSummary}
                </div>
              </div>
            </section>

            {/* Timeline */}
            <section>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-6 flex items-center gap-2">
                <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                Timeline
              </h2>
              <div className="bg-muted border border-border rounded-2xl p-6 md:p-8">
                <div className="relative border-l border-border ml-3 space-y-8">
                  {data.timeline.map((item, idx) => (
                    <div key={idx} className="relative pl-8">
                      <div className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-primary shadow-[0_0_10px_rgba(0,0,0,0.2)]"></div>
                      <div className="text-xs font-semibold text-primary uppercase tracking-wider mb-1">{item.date}</div>
                      <div className="text-sm text-foreground font-medium">{item.event}</div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Potential Risks */}
            <section>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4 flex items-center gap-2">
                <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                Potential Risks
              </h2>
              <div className="space-y-3">
                {data.risks.map((risk, idx) => (
                  <div key={idx} className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-red-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
                    </div>
                    <span className="text-sm text-muted-foreground font-medium">{risk}</span>
                  </div>
                ))}
              </div>
            </section>

          </div>

          {/* SIDE COLUMN */}
          <div className="space-y-12">
            
            {/* Key Insights */}
            <section>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Key Insights</h2>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-muted border border-border rounded-xl p-4 flex flex-col justify-center items-center text-center">
                  <div className="text-2xl font-semibold text-foreground mb-1">{data.metrics.parties}</div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Parties</div>
                </div>
                <div className="bg-muted border border-border rounded-xl p-4 flex flex-col justify-center items-center text-center">
                  <div className="text-2xl font-semibold text-foreground mb-1">{data.metrics.dates}</div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Dates</div>
                </div>
                <div className="bg-muted border border-border rounded-xl p-4 flex flex-col justify-center items-center text-center">
                  <div className="text-2xl font-semibold text-primary mb-1">{data.metrics.risks}</div>
                  <div className="text-[10px] text-primary uppercase tracking-wider">Risks</div>
                </div>
                <div className="bg-muted border border-border rounded-xl p-4 flex flex-col justify-center items-center text-center">
                  <div className="text-2xl font-semibold text-foreground mb-1">{data.metrics.sections}</div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Sections</div>
                </div>
              </div>
            </section>

            {/* Parties Identified */}
            <section>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Parties Identified</h2>
              <div className="flex flex-col gap-2">
                {data.parties.map((party, idx) => (
                  <div key={idx} className="bg-muted border border-border rounded-lg px-3 py-2.5 flex items-center gap-3">
                    <svg className="w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                    <span className="text-sm font-medium text-foreground">{party}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Suggested Questions */}
            <section>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4 flex items-center gap-2">
                <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path></svg>
                Suggested Questions
              </h2>
              <div className="flex flex-col gap-2">
                {data.questions.map((question, idx) => (
                  <button 
                    key={idx} 
                    onClick={() => {
                      setQuestionInput(question);
                      setIsModalOpen(true);
                    }}
                    className="bg-muted border border-border hover:border-ring hover:bg-secondary rounded-lg p-3 text-left transition-all group"
                  >
                    <span className="text-sm text-muted-foreground group-hover:text-primary block">{question}</span>
                  </button>
                ))}
              </div>
            </section>
            
          </div>
        </div>

        {/* What Specter Can Do Next */}
        <div className="mt-16 pt-16 border-t border-border">
          <h2 className="text-xl font-semibold text-center text-foreground mb-8">What Specter Can Do Next</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-muted border border-border rounded-2xl p-6 text-center">
              <div className="w-12 h-12 bg-secondary rounded-full mx-auto flex items-center justify-center mb-4">
                <svg className="w-5 h-5 text-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path></svg>
              </div>
              <h3 className="text-base font-semibold text-foreground mb-2">Ask Questions About Your Case</h3>
              <p className="text-xs text-muted-foreground">Chat with your documents instantly to find facts.</p>
            </div>
            <div className="bg-muted border border-border rounded-2xl p-6 text-center">
              <div className="w-12 h-12 bg-secondary rounded-full mx-auto flex items-center justify-center mb-4">
                <svg className="w-5 h-5 text-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
              </div>
              <h3 className="text-base font-semibold text-foreground mb-2">Search Across Documents</h3>
              <p className="text-xs text-muted-foreground">Locate specific clauses and entities in seconds.</p>
            </div>
            <div className="bg-muted border border-border rounded-2xl p-6 text-center">
              <div className="w-12 h-12 bg-secondary rounded-full mx-auto flex items-center justify-center mb-4">
                <svg className="w-5 h-5 text-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
              </div>
              <h3 className="text-base font-semibold text-foreground mb-2">Generate Legal Insights</h3>
              <p className="text-xs text-muted-foreground">Draft summaries, timelines, and strategy docs.</p>
            </div>
          </div>
        </div>

        {/* BOTTOM CTAS */}
        <div className="mt-16 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button 
            onClick={() => router.push('/dashboard')}
            className="w-full sm:w-64 h-12 bg-primary text-primary-foreground hover:-translate-y-[1px] hover:shadow-md hover:ring-1 hover:ring-foreground/20 transition-all duration-300 font-semibold text-base rounded-xl transition-all shadow-[0_4px_12px_rgba(0,0,0,0.1)] flex items-center justify-center gap-2"
          >
            Enter Workspace
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
            </svg>
          </Button>
          
          <Button 
            variant="outline"
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto h-12 px-8 bg-transparent border border-border text-foreground hover:bg-secondary hover:text-primary font-medium text-base rounded-xl transition-all"
          >
            Ask First Question
          </Button>
        </div>

      </div>

      {/* LIGHTWEIGHT AI ASSISTANT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-background border border-border rounded-2xl shadow-2xl overflow-hidden relative">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-primary"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
            
            <div className="p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.1)]">
                  <svg className="w-5 h-5 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                </div>
                <h2 className="text-xl font-semibold text-foreground">Ask Specter</h2>
              </div>
              
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">What would you like to know about this case?</p>
                <div className="relative">
                  <input 
                    type="text" 
                    value={questionInput}
                    onChange={(e) => setQuestionInput(e.target.value)}
                    placeholder="E.g., Summarize the evidence..."
                    autoFocus
                    className="w-full bg-secondary border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ring focus:ring-1 focus:ring-ring py-3 pl-4 pr-12 transition-all"
                  />
                  <button className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-muted hover:bg-primary text-foreground hover:text-primary-foreground flex items-center justify-center transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 12h14M12 5l7 7-7 7"></path></svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default function AISummaryPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen w-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-border border-t-[#111111] animate-spin"></div>
      </div>
    }>
      <AISummaryContent />
    </Suspense>
  );
}
