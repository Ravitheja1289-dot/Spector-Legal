'use client';

import { Sparkles, Zap, BrainCircuit, Bot } from 'lucide-react';
import { updateAIConfig } from '@/app/dashboard/settings/actions';
import { useState } from 'react';

export default function AIConfigSettings({ initialData }: { initialData?: any }) {
  const [isPending, setIsPending] = useState(false);
  const aiSettings = initialData?.aiSettings || { default_model: 'gpt-4o', temperature: 0.4, strict_terminology: true, plain_english_summaries: false };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsPending(true);
    const formData = new FormData(e.currentTarget);
    try {
      await updateAIConfig(formData);
    } catch (error) {
      console.error(error);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-xl font-semibold text-white tracking-tight flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#F97316]" />
          AI Configuration
        </h2>
        <p className="text-[#A1A1AA] text-[13px] mt-1">Configure default models, drafting styles, and temperature.</p>
      </div>

      <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl overflow-hidden">
        <form onSubmit={handleSubmit} className="flex flex-col h-full">
          <div className="p-6 md:p-8 space-y-8">
            
            {/* Model Selection */}
            <div className="space-y-4 pb-8 border-b border-[#1F1F1F]">
              <h3 className="text-[14px] font-semibold text-white">Default Assistant Model</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                
                <label className="cursor-pointer group">
                  <input type="radio" name="defaultModel" value="gpt-4o" className="peer sr-only" defaultChecked={aiSettings.default_model === 'gpt-4o'} />
                  <div className="p-4 rounded-xl border border-[#27272A] bg-[#18181B] peer-checked:border-[#F97316] peer-checked:bg-[#F97316]/5 transition-all relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-[#F97316]/10 rounded-full blur-xl -translate-y-1/2 translate-x-1/2 group-hover:bg-[#F97316]/20 transition-colors"></div>
                    <BrainCircuit className="w-6 h-6 text-white mb-3 relative z-10" />
                    <h4 className="text-[14px] font-medium text-white mb-1 relative z-10">GPT-4o</h4>
                    <p className="text-[12px] text-[#A1A1AA] relative z-10">Best for complex legal reasoning.</p>
                  </div>
                </label>

                <label className="cursor-pointer group">
                  <input type="radio" name="defaultModel" value="claude-3.5-sonnet" className="peer sr-only" defaultChecked={aiSettings.default_model === 'claude-3.5-sonnet'} />
                  <div className="p-4 rounded-xl border border-[#27272A] bg-[#18181B] peer-checked:border-[#F97316] peer-checked:bg-[#F97316]/5 transition-all relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/10 rounded-full blur-xl -translate-y-1/2 translate-x-1/2 group-hover:bg-blue-500/20 transition-colors"></div>
                    <Zap className="w-6 h-6 text-white mb-3 relative z-10" />
                    <h4 className="text-[14px] font-medium text-white mb-1 relative z-10">Claude 3.5</h4>
                    <p className="text-[12px] text-[#A1A1AA] relative z-10">Fastest for summarizing long documents.</p>
                  </div>
                </label>

                <label className="cursor-pointer group">
                  <input type="radio" name="defaultModel" value="gpt-4o-mini" className="peer sr-only" defaultChecked={aiSettings.default_model === 'gpt-4o-mini'} />
                  <div className="p-4 rounded-xl border border-[#27272A] bg-[#18181B] peer-checked:border-[#F97316] peer-checked:bg-[#F97316]/5 transition-all relative overflow-hidden">
                    <Bot className="w-6 h-6 text-white mb-3 relative z-10" />
                    <h4 className="text-[14px] font-medium text-white mb-1 relative z-10">GPT-4o Mini</h4>
                    <p className="text-[12px] text-[#A1A1AA] relative z-10">Cost-effective for quick extractions.</p>
                  </div>
                </label>

              </div>
            </div>

            {/* Drafting Style */}
            <div className="space-y-6">
              <h3 className="text-[14px] font-semibold text-white">Drafting Preferences</h3>
              
              <div className="space-y-4">
                <label className="flex items-start gap-3 cursor-pointer group">
                  <div className="relative flex items-center justify-center w-5 h-5 mt-0.5">
                    <input type="checkbox" name="strictTerminology" className="peer sr-only" defaultChecked={aiSettings.strict_terminology} />
                    <div className="w-5 h-5 rounded border border-[#333333] bg-[#1F1F1F] peer-checked:bg-[#F97316] peer-checked:border-[#F97316] transition-colors"></div>
                    <svg className="absolute w-3 h-3 text-white opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"></path></svg>
                  </div>
                  <div>
                    <p className="text-[13px] font-medium text-white group-hover:text-[#F97316] transition-colors">Strict legal terminology</p>
                    <p className="text-[11px] text-[#A1A1AA]">AI will prioritize formal Latin phrases and strict legal definitions.</p>
                  </div>
                </label>

                <label className="flex items-start gap-3 cursor-pointer group">
                  <div className="relative flex items-center justify-center w-5 h-5 mt-0.5">
                    <input type="checkbox" name="plainEnglishSummaries" className="peer sr-only" defaultChecked={aiSettings.plain_english_summaries} />
                    <div className="w-5 h-5 rounded border border-[#333333] bg-[#1F1F1F] peer-checked:bg-[#F97316] peer-checked:border-[#F97316] transition-colors"></div>
                    <svg className="absolute w-3 h-3 text-white opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"></path></svg>
                  </div>
                  <div>
                    <p className="text-[13px] font-medium text-white group-hover:text-[#F97316] transition-colors">Plain English summaries</p>
                    <p className="text-[11px] text-[#A1A1AA]">Automatically generate a plain English summary for every drafted clause.</p>
                  </div>
                </label>
              </div>

              <div className="space-y-3 pt-4 border-t border-[#1F1F1F]">
                <div className="flex justify-between items-center">
                  <label className="text-[13px] font-medium text-[#E4E4E7]">Creativity (Temperature)</label>
                </div>
                <input 
                  type="range" 
                  name="temperature"
                  min="0" 
                  max="1" 
                  step="0.1" 
                  defaultValue={aiSettings.temperature}
                  className="w-full h-1.5 bg-[#333333] rounded-lg appearance-none cursor-pointer accent-[#F97316]"
                />
                <div className="flex justify-between text-[11px] text-[#A1A1AA]">
                  <span>Precise / Predictable (0.0)</span>
                  <span>Creative / Varied (1.0)</span>
                </div>
              </div>

            </div>

          </div>
          <div className="bg-[#050505] p-4 px-6 md:px-8 border-t border-[#1F1F1F] flex justify-end">
            <button 
              type="submit" 
              disabled={isPending}
              className="px-5 py-2.5 bg-[#F97316] hover:bg-[#EA580C] text-white rounded-lg text-[13px] font-medium transition-colors shadow-[0_0_15px_rgba(249,115,22,0.2)] disabled:opacity-50"
            >
              {isPending ? 'Saving...' : 'Save AI Configuration'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
