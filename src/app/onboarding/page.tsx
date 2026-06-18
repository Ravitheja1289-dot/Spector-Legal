"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function OnboardingPage() {
  const router = useRouter();
  const [role, setRole] = useState('Solo Lawyer');
  const [workspaceName, setWorkspaceName] = useState('Ravi Legal Practice');
  const [practiceArea, setPracticeArea] = useState('');

  const roles = ['Solo Lawyer', 'Law Firm', 'Corporate Legal Team'];
  const practiceAreas = ['Civil', 'Criminal', 'Corporate', 'Property', 'Family', 'Tax', 'General Practice'];

  const handleContinue = () => {
    // Simulated: Create organization record
    router.push('/onboarding/create-first-matter');
  };

  return (
    <div className="min-h-screen h-[100dvh] w-screen overflow-hidden bg-[#000000] text-[#FFFFFF] flex flex-col items-center justify-center p-4 md:p-6 selection:bg-[#F97316]/30 selection:text-white">
      <div className="w-full max-w-xl bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl p-6 md:p-10 shadow-2xl relative overflow-y-auto max-h-[100dvh] custom-scrollbar">
        {/* Subtle top glow from orange */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-[2px] bg-gradient-to-r from-transparent via-[#F97316] to-transparent opacity-30 rounded-t-2xl"></div>
        
        <div className="mb-8 text-center">
          <div className="text-xs font-semibold tracking-widest text-[#F97316] uppercase mb-4">Step 1 of 3</div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#FFFFFF] mb-2">Welcome to Specter</h1>
          <p className="text-[#A1A1AA] text-sm">Let's set up your legal workspace.</p>
        </div>

        <div className="space-y-8">
          {/* Section 1: Role */}
          <div className="space-y-3">
            <Label className="text-xs font-medium text-[#A1A1AA]">What best describes you?</Label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {roles.map((r) => (
                <div
                  key={r}
                  onClick={() => setRole(r)}
                  className={`cursor-pointer rounded-xl border p-3 flex items-center justify-center min-h-[4rem] text-center text-sm transition-all duration-200 ${
                    role === r 
                      ? 'border-[#F97316] bg-[#F97316]/10 text-white shadow-[0_0_15px_rgba(249,115,22,0.1)]' 
                      : 'border-[#1F1F1F] bg-[#111111] text-[#A1A1AA] hover:border-[#F97316]/50 hover:bg-[#151515] hover:text-white'
                  }`}
                >
                  <span className="font-medium">{r}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: Workspace Name */}
          <div className="space-y-3">
            <Label className="text-xs font-medium text-[#A1A1AA]" htmlFor="workspace-name">Workspace Name</Label>
            <Input 
              id="workspace-name"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              className="h-11 bg-[#111111] border-[#1F1F1F] rounded-xl text-white focus-visible:ring-1 focus-visible:ring-[#F97316] focus-visible:ring-offset-0 focus-visible:border-[#F97316] transition-all px-4"
            />
          </div>

          {/* Section 3: Practice Area */}
          <div className="space-y-3">
            <Label className="text-xs font-medium text-[#A1A1AA]">Primary Practice Area</Label>
            <Select value={practiceArea} onValueChange={(val) => setPracticeArea(val || '')}>
              <SelectTrigger className="h-11 bg-[#111111] border-[#1F1F1F] rounded-xl text-white focus:ring-1 focus:ring-[#F97316] focus:ring-offset-0 data-[state=open]:border-[#F97316] transition-all px-4">
                <SelectValue placeholder="Select a practice area" />
              </SelectTrigger>
              <SelectContent className="bg-[#111111] border-[#1F1F1F] text-white rounded-xl shadow-2xl">
                {practiceAreas.map((area) => (
                  <SelectItem key={area} value={area} className="focus:bg-[#F97316]/20 focus:text-white cursor-pointer rounded-lg my-0.5 pl-3 transition-colors duration-200 ease-in-out">
                    {area}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="pt-4">
            <Button 
              onClick={handleContinue}
              className="w-full h-11 bg-[#FFFFFF] text-[#000000] hover:bg-[#E4E4E7] font-semibold text-base rounded-xl transition-all duration-200 ease-out hover:scale-[1.02] active:scale-[0.98] shadow-sm flex items-center justify-center gap-2"
            >
              Continue
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
              </svg>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
