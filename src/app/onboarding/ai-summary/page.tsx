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
      <div className="min-h-screen w-screen bg-[#000000] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#1F1F1F] border-t-[#F97316] animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-screen overflow-x-hidden bg-[#000000] text-[#FFFFFF] font-sans selection:bg-[#F97316]/30 selection:text-white pb-24 relative">
      <UserProfile />
      
      {/* Background glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[500px] bg-gradient-to-b from-[#F97316]/[0.03] to-transparent pointer-events-none rounded-b-full"></div>

      <div className="max-w-4xl w-full mx-auto px-6 pt-16 relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-1000">
        
        {/* HEADER */}
        <div className="mb-12 text-center md:text-left flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#1F1F1F] pb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#111111] border border-[#1F1F1F] text-[#F97316] text-[10px] font-semibold uppercase tracking-widest mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F97316] animate-pulse"></span>
              AI Generated Analysis
            </div>
            <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-white mb-3">Matter Summary</h1>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-sm text-[#A1A1AA]">
              <span className="text-white font-medium">Employment Agreement Dispute</span>
              <span className="w-1 h-1 rounded-full bg-[#1F1F1F]"></span>
              <span>ABC Holdings</span>
              <span className="w-1 h-1 rounded-full bg-[#1F1F1F]"></span>
              <span>Litigation</span>
            </div>
          </div>
          
          <div className="text-sm text-[#52525B] font-medium bg-[#0A0A0A] border border-[#1F1F1F] px-4 py-2 rounded-lg">
            Generated just now
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* MAIN COLUMN */}
          <div className="lg:col-span-2 space-y-12">
            
            {/* Executive Summary */}
            <section>
              <h2 className="text-sm font-semibold text-[#A1A1AA] uppercase tracking-wider mb-4 flex items-center gap-2">
                <svg className="w-4 h-4 text-[#F97316]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                Executive Summary
              </h2>
              <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl p-6 md:p-8 relative overflow-hidden group hover:border-[#F97316]/30 transition-colors">
                <div className="absolute top-0 left-0 w-1 h-full bg-[#F97316]/50 group-hover:bg-[#F97316] transition-colors"></div>
                <div className="prose prose-invert max-w-none text-[#E4E4E7] text-base leading-relaxed whitespace-pre-wrap">
                  {data.executiveSummary}
                </div>
              </div>
            </section>

            {/* Timeline */}
            <section>
              <h2 className="text-sm font-semibold text-[#A1A1AA] uppercase tracking-wider mb-6 flex items-center gap-2">
                <svg className="w-4 h-4 text-[#F97316]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                Timeline
              </h2>
              <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl p-6 md:p-8">
                <div className="relative border-l border-[#1F1F1F] ml-3 space-y-8">
                  {data.timeline.map((item, idx) => (
                    <div key={idx} className="relative pl-8">
                      <div className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#F97316] shadow-[0_0_10px_rgba(249,115,22,0.6)]"></div>
                      <div className="text-xs font-semibold text-[#F97316] uppercase tracking-wider mb-1">{item.date}</div>
                      <div className="text-sm text-white font-medium">{item.event}</div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Potential Risks */}
            <section>
              <h2 className="text-sm font-semibold text-[#A1A1AA] uppercase tracking-wider mb-4 flex items-center gap-2">
                <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                Potential Risks
              </h2>
              <div className="space-y-3">
                {data.risks.map((risk, idx) => (
                  <div key={idx} className="bg-[#0A0A0A] border border-red-900/30 rounded-xl p-4 flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-red-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
                    </div>
                    <span className="text-sm text-[#E4E4E7] font-medium">{risk}</span>
                  </div>
                ))}
              </div>
            </section>

          </div>

          {/* SIDE COLUMN */}
          <div className="space-y-12">
            
            {/* Key Insights */}
            <section>
              <h2 className="text-sm font-semibold text-[#A1A1AA] uppercase tracking-wider mb-4">Key Insights</h2>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl p-4 flex flex-col justify-center items-center text-center">
                  <div className="text-2xl font-semibold text-white mb-1">{data.metrics.parties}</div>
                  <div className="text-[10px] text-[#A1A1AA] uppercase tracking-wider">Parties</div>
                </div>
                <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl p-4 flex flex-col justify-center items-center text-center">
                  <div className="text-2xl font-semibold text-white mb-1">{data.metrics.dates}</div>
                  <div className="text-[10px] text-[#A1A1AA] uppercase tracking-wider">Dates</div>
                </div>
                <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl p-4 flex flex-col justify-center items-center text-center">
                  <div className="text-2xl font-semibold text-[#F97316] mb-1">{data.metrics.risks}</div>
                  <div className="text-[10px] text-[#F97316] uppercase tracking-wider">Risks</div>
                </div>
                <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl p-4 flex flex-col justify-center items-center text-center">
                  <div className="text-2xl font-semibold text-white mb-1">{data.metrics.sections}</div>
                  <div className="text-[10px] text-[#A1A1AA] uppercase tracking-wider">Sections</div>
                </div>
              </div>
            </section>

            {/* Parties Identified */}
            <section>
              <h2 className="text-sm font-semibold text-[#A1A1AA] uppercase tracking-wider mb-4">Parties Identified</h2>
              <div className="flex flex-col gap-2">
                {data.parties.map((party, idx) => (
                  <div key={idx} className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-lg px-3 py-2.5 flex items-center gap-3">
                    <svg className="w-4 h-4 text-[#52525B]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                    <span className="text-sm font-medium text-white">{party}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Suggested Questions */}
            <section>
              <h2 className="text-sm font-semibold text-[#A1A1AA] uppercase tracking-wider mb-4 flex items-center gap-2">
                <svg className="w-4 h-4 text-[#F97316]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path></svg>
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
                    className="bg-[#0A0A0A] border border-[#1F1F1F] hover:border-[#F97316]/50 hover:bg-[#111111] rounded-lg p-3 text-left transition-all group"
                  >
                    <span className="text-sm text-[#E4E4E7] group-hover:text-white block">{question}</span>
                  </button>
                ))}
              </div>
            </section>
            
          </div>
        </div>

        {/* What Specter Can Do Next */}
        <div className="mt-16 pt-16 border-t border-[#1F1F1F]">
          <h2 className="text-xl font-semibold text-center text-white mb-8">What Specter Can Do Next</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl p-6 text-center">
              <div className="w-12 h-12 bg-[#111111] rounded-full mx-auto flex items-center justify-center mb-4">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path></svg>
              </div>
              <h3 className="text-base font-semibold text-white mb-2">Ask Questions About Your Matter</h3>
              <p className="text-xs text-[#A1A1AA]">Chat with your documents instantly to find facts.</p>
            </div>
            <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl p-6 text-center">
              <div className="w-12 h-12 bg-[#111111] rounded-full mx-auto flex items-center justify-center mb-4">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
              </div>
              <h3 className="text-base font-semibold text-white mb-2">Search Across Documents</h3>
              <p className="text-xs text-[#A1A1AA]">Locate specific clauses and entities in seconds.</p>
            </div>
            <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl p-6 text-center">
              <div className="w-12 h-12 bg-[#111111] rounded-full mx-auto flex items-center justify-center mb-4">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
              </div>
              <h3 className="text-base font-semibold text-white mb-2">Generate Legal Insights</h3>
              <p className="text-xs text-[#A1A1AA]">Draft summaries, timelines, and strategy docs.</p>
            </div>
          </div>
        </div>

        {/* BOTTOM CTAS */}
        <div className="mt-16 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button 
            onClick={() => router.push('/dashboard')}
            className="w-full sm:w-64 h-12 bg-[#FFFFFF] text-[#000000] hover:bg-[#E4E4E7] font-semibold text-base rounded-xl transition-all shadow-[0_0_15px_rgba(255,255,255,0.15)] flex items-center justify-center gap-2"
          >
            Enter Workspace
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
            </svg>
          </Button>
          
          <Button 
            variant="outline"
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto h-12 px-8 bg-transparent border border-[#1F1F1F] text-[#FFFFFF] hover:bg-[#111111] hover:text-white font-medium text-base rounded-xl transition-all"
          >
            Ask First Question
          </Button>
        </div>

      </div>

      {/* LIGHTWEIGHT AI ASSISTANT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl shadow-2xl overflow-hidden relative">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-[#A1A1AA] hover:text-white"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
            
            <div className="p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-lg bg-[#F97316] flex items-center justify-center shadow-[0_0_15px_rgba(249,115,22,0.3)]">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                </div>
                <h2 className="text-xl font-semibold text-white">Ask Specter</h2>
              </div>
              
              <div className="space-y-4">
                <p className="text-sm text-[#A1A1AA]">What would you like to know about this matter?</p>
                <div className="relative">
                  <input 
                    type="text" 
                    value={questionInput}
                    onChange={(e) => setQuestionInput(e.target.value)}
                    placeholder="E.g., Summarize the evidence..."
                    autoFocus
                    className="w-full bg-[#111111] border border-[#1F1F1F] rounded-xl text-white placeholder:text-[#52525B] focus:outline-none focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316] py-3 pl-4 pr-12 transition-all"
                  />
                  <button className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-[#1F1F1F] hover:bg-[#F97316] text-white flex items-center justify-center transition-colors">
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
      <div className="min-h-screen w-screen bg-[#000000] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#1F1F1F] border-t-[#F97316] animate-spin"></div>
      </div>
    }>
      <AISummaryContent />
    </Suspense>
  );
}
