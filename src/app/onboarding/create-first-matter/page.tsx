"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

const MATTER_TYPES = [
  'Litigation',
  'Contract Review',
  'Corporate',
  'Property',
  'Criminal',
  'Civil'
];

const EXAMPLES: Record<string, { matter: string, client: string, docs: string[] }> = {
  'Litigation': {
    matter: 'Johnson vs State',
    client: 'John Johnson',
    docs: ['Witness Statements', 'Court Orders', 'Evidence Files', 'Legal Notices']
  },
  'Contract Review': {
    matter: 'Employment Agreement Review',
    client: 'ABC Technologies',
    docs: ['Employment Contract', 'Amendments', 'Compliance Documents']
  },
  'Corporate': {
    matter: 'Acquisition Due Diligence',
    client: 'ABC Holdings',
    docs: ['Shareholder Agreements', 'Board Resolutions', 'Financial Documents']
  },
  'Property': {
    matter: 'Property Ownership Dispute',
    client: 'Ravi Estates',
    docs: ['Sale Deeds', 'Registration Documents', 'Survey Reports']
  },
  'Criminal': {
    matter: 'State vs Michael Brown',
    client: 'Michael Brown',
    docs: ['FIR', 'Evidence Records', 'Witness Statements']
  },
  'Civil': {
    matter: 'Contract Breach Claim',
    client: 'Sarah Williams',
    docs: ['Agreements', 'Notices', 'Correspondence']
  }
};

export default function CreateFirstMatterPage() {
  const router = useRouter();
  
  const [matterName, setMatterName] = useState('');
  const [clientName, setClientName] = useState('');
  const [matterType, setMatterType] = useState('');
  const [description, setDescription] = useState('');

  const isValid = matterName.trim() !== '' && clientName.trim() !== '' && matterType !== '';

  const handleContinue = () => {
    if (!isValid) return;
    // Simulated: Create matter record, associate with workspace
    router.push('/onboarding/upload-first-document');
  };

  const activeExample = matterType ? EXAMPLES[matterType] : null;

  return (
    <div className="flex flex-col-reverse lg:flex-row h-[100dvh] w-screen overflow-hidden bg-[#000000] text-[#FFFFFF] selection:bg-[#F97316]/30 selection:text-white">
      
      {/* Left Panel: Form */}
      <div className="flex-1 lg:w-3/5 h-full overflow-y-auto custom-scrollbar p-6 lg:p-12 xl:p-16 flex flex-col justify-center relative">
        <div className="max-w-2xl w-full mx-auto">
          
          <div className="mb-8">
            <div className="text-xs font-semibold tracking-widest text-[#F97316] uppercase mb-3">Step 2 of 3</div>
            <h1 className="text-3xl font-semibold tracking-tight text-[#FFFFFF] mb-2">Create Your First Matter</h1>
            <p className="text-[#A1A1AA] text-sm">Every document, conversation, timeline, and insight in Specter starts with a matter.</p>
          </div>

          <div className="space-y-8">
            
            {/* Field 1: Matter Name */}
            <div className="space-y-3">
              <Label className="text-sm font-medium text-[#FFFFFF]" htmlFor="matter-name">Matter Name</Label>
              <Input 
                id="matter-name"
                value={matterName}
                onChange={(e) => setMatterName(e.target.value)}
                placeholder="Enter a matter name"
                className="h-11 bg-[#0A0A0A] border-[#1F1F1F] rounded-xl text-white placeholder:text-[#52525B] focus-visible:ring-1 focus-visible:ring-[#F97316] focus-visible:ring-offset-0 focus-visible:border-[#F97316] transition-all px-4"
              />
              <p className="text-xs text-[#52525B] mt-2">
                Examples: Johnson vs State, ABC Property Dispute, Employment Agreement Review...
              </p>
            </div>

            {/* Field 2: Client Name */}
            <div className="space-y-3">
              <Label className="text-sm font-medium text-[#FFFFFF]" htmlFor="client-name">Client Name</Label>
              <Input 
                id="client-name"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Enter client or company name"
                className="h-11 bg-[#0A0A0A] border-[#1F1F1F] rounded-xl text-white placeholder:text-[#52525B] focus-visible:ring-1 focus-visible:ring-[#F97316] focus-visible:ring-offset-0 focus-visible:border-[#F97316] transition-all px-4"
              />
              <p className="text-xs text-[#52525B] mt-2">
                Examples: John Johnson, ABC Pvt Ltd, TechNova Solutions...
              </p>
            </div>

            {/* Field 3: Matter Type */}
            <div className="space-y-3">
              <Label className="text-sm font-medium text-[#FFFFFF]">Matter Type</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {MATTER_TYPES.map((type) => (
                  <div
                    key={type}
                    onClick={() => setMatterType(type)}
                    className={`cursor-pointer rounded-xl border p-3 flex items-center justify-center min-h-[3.5rem] text-center text-sm transition-all duration-200 select-none ${
                      matterType === type 
                        ? 'border-[#F97316] bg-[#F97316]/10 text-white shadow-[0_0_15px_rgba(249,115,22,0.15)] translate-y-[-1px]' 
                        : 'border-[#1F1F1F] bg-[#0A0A0A] text-[#A1A1AA] hover:border-[#F97316]/50 hover:bg-[#111111] hover:text-white'
                    }`}
                  >
                    <span className="font-medium">{type}</span>
                  </div>
                ))}
              </div>
              
              {/* Dynamic Example Panel */}
              {activeExample && (
                <div className="mt-4 p-4 rounded-xl border border-[#1F1F1F] bg-[#050505] animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="text-xs text-[#A1A1AA] mb-3">How Specter organizes {matterType}</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-[#52525B] mb-1">Example Matter</div>
                      <div className="text-sm font-medium text-white">{activeExample.matter}</div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-[#52525B] mb-1">Client</div>
                      <div className="text-sm font-medium text-white">{activeExample.client}</div>
                    </div>
                    <div className="sm:col-span-2">
                      <div className="text-[10px] uppercase tracking-wider text-[#52525B] mb-1">Documents Typically Added</div>
                      <div className="flex flex-wrap gap-2 mt-1.5">
                        {activeExample.docs.map(doc => (
                          <span key={doc} className="text-xs bg-[#111111] border border-[#1F1F1F] px-2 py-1 rounded-md text-[#A1A1AA]">
                            {doc}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Field 4: Matter Description */}
            <div className="space-y-3 pb-8">
              <Label className="text-sm font-medium text-[#FFFFFF]" htmlFor="description">Matter Description <span className="text-[#52525B] font-normal">(Optional)</span></Label>
              <Textarea 
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Briefly describe the matter, dispute, transaction, or legal issue..."
                className="min-h-[80px] resize-none bg-[#0A0A0A] border-[#1F1F1F] rounded-xl text-white placeholder:text-[#52525B] focus-visible:ring-1 focus-visible:ring-[#F97316] focus-visible:ring-offset-0 focus-visible:border-[#F97316] transition-all px-4 py-3"
              />
              <p className="text-xs text-[#A1A1AA]">
                This helps Specter's AI generate better summaries and suggestions later.
              </p>
            </div>

          </div>
        </div>
      </div>

      {/* Right Panel: Live Preview (Hidden on mobile) */}
      <div className="hidden lg:flex lg:w-2/5 h-full bg-[#050505] border-l border-[#1F1F1F] flex-col items-center justify-center p-12">
        <div className="w-full max-w-md">
          <div className="text-xs font-medium text-[#A1A1AA] uppercase tracking-wider mb-6 ml-2">Live Preview</div>
          
          <div className="w-full bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl p-6 shadow-2xl relative overflow-hidden">
            {/* Soft decorative glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#F97316]/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
            
            <div className="flex items-start justify-between mb-8">
              <div>
                <h3 className="text-xl font-semibold text-white mb-1">
                  {matterName || 'Untitled Matter'}
                </h3>
                <p className="text-sm text-[#A1A1AA]">
                  {clientName || 'No Client Assigned'}
                </p>
              </div>
              <div className="px-2.5 py-1 rounded-full border border-[#1F1F1F] bg-[#111111] text-[10px] font-medium tracking-wide text-[#A1A1AA] uppercase">
                {matterType || 'Uncategorized'}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 pt-6 border-t border-[#1F1F1F]">
              <div>
                <div className="text-[10px] text-[#52525B] uppercase tracking-wider mb-1">Status</div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500/80"></div>
                  <span className="text-sm text-white font-medium">Active</span>
                </div>
              </div>
              <div>
                <div className="text-[10px] text-[#52525B] uppercase tracking-wider mb-1">Documents</div>
                <div className="text-sm text-white font-medium">0 Uploaded</div>
              </div>
              
              {description && (
                <div className="col-span-2 mt-2">
                   <div className="text-[10px] text-[#52525B] uppercase tracking-wider mb-1.5">Description Summary</div>
                   <p className="text-xs text-[#A1A1AA] leading-relaxed line-clamp-3">
                     {description}
                   </p>
                </div>
              )}
            </div>

          </div>

          <div className="mt-8">
            <Button 
              disabled={!isValid}
              onClick={handleContinue}
              className="w-full h-12 bg-[#FFFFFF] text-[#000000] hover:bg-[#E4E4E7] disabled:bg-[#111111] disabled:text-[#52525B] disabled:border border-[#1F1F1F] font-semibold text-base rounded-xl transition-all duration-300 ease-out hover:scale-[1.02] active:scale-[0.98] shadow-sm flex items-center justify-center gap-2"
            >
              Create Matter
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
              </svg>
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile CTA (Fixed at bottom) */}
      <div className="lg:hidden fixed bottom-0 left-0 w-full p-4 bg-gradient-to-t from-[#000000] via-[#000000] to-transparent z-50">
        <Button 
          disabled={!isValid}
          onClick={handleContinue}
          className="w-full h-12 bg-[#FFFFFF] text-[#000000] hover:bg-[#E4E4E7] disabled:bg-[#111111] disabled:text-[#52525B] disabled:border border-[#1F1F1F] font-semibold text-base rounded-xl transition-all duration-300 shadow-xl flex items-center justify-center gap-2"
        >
          Create Matter
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
          </svg>
        </Button>
      </div>

    </div>
  );
}
