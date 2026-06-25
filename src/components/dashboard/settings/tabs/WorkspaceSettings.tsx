'use client';

import { Building2, UploadCloud } from 'lucide-react';
import { updateWorkspace } from '@/app/dashboard/settings/actions';
import { useState } from 'react';

export default function WorkspaceSettings({ initialData }: { initialData?: any }) {
  const [isPending, setIsPending] = useState(false);
  const organization = initialData?.organization || {};

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsPending(true);
    const formData = new FormData(e.currentTarget);
    try {
      await updateWorkspace(formData);
    } catch (error) {
      console.error(error);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-xl font-semibold text-white tracking-tight">Workspace Details</h2>
        <p className="text-[#A1A1AA] text-[13px] mt-1">Manage your firm's branding and primary information.</p>
      </div>

      <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl overflow-hidden">
        <form onSubmit={handleSubmit} className="flex flex-col h-full">
          <div className="p-6 md:p-8 space-y-8">
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 pb-8 border-b border-[#1F1F1F]">
              <div className="w-24 h-24 rounded-xl bg-[#18181B] border border-[#27272A] flex flex-col items-center justify-center text-[#A1A1AA] hover:border-[#F97316]/50 transition-colors cursor-pointer group">
                <UploadCloud className="w-6 h-6 mb-2 group-hover:text-[#F97316] transition-colors" />
                <span className="text-[11px] font-medium">Upload Logo</span>
              </div>
              <div>
                <h3 className="text-[15px] font-medium text-white">Firm Logo</h3>
                <p className="text-[#A1A1AA] text-[13px] mt-1 mb-3 max-w-sm">
                  This logo will appear on all your exported documents, invoices, and client portals.
                </p>
                <p className="text-[#71717A] text-[11px]">Recommended size: 512x512px. SVG or PNG.</p>
              </div>
            </div>

            <div className="space-y-6 max-w-2xl">
              <div className="space-y-2">
                <label className="text-[13px] font-medium text-[#E4E4E7]">Workspace Name</label>
                <input 
                  type="text" 
                  name="name"
                  defaultValue={organization.name || ''}
                  className="w-full bg-[#18181B] border border-[#27272A] text-white text-[14px] rounded-lg px-4 py-2.5 focus:outline-none focus:border-[#F97316]/50 focus:ring-1 focus:ring-[#F97316]/50 transition-all"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-[13px] font-medium text-[#E4E4E7]">Workspace URL</label>
                <div className="flex">
                  <span className="inline-flex items-center px-4 rounded-l-lg border border-r-0 border-[#27272A] bg-[#18181B]/50 text-[#71717A] text-[14px]">
                    specter.legal/
                  </span>
                  <input 
                    type="text" 
                    defaultValue={organization.slug || 'my-workspace'}
                    disabled
                    className="flex-1 bg-[#18181B]/50 border border-[#27272A]/50 text-[#A1A1AA] text-[14px] rounded-r-lg px-4 py-2.5 cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[13px] font-medium text-[#E4E4E7]">Primary Practice Area</label>
                  <select 
                    name="practiceArea"
                    className="w-full bg-[#18181B] border border-[#27272A] text-white text-[14px] rounded-lg px-4 py-2.5 focus:outline-none focus:border-[#F97316]/50 focus:ring-1 focus:ring-[#F97316]/50 transition-all appearance-none"
                    defaultValue="corporate"
                  >
                    <option value="corporate">Corporate Law</option>
                    <option value="litigation">Litigation</option>
                    <option value="ip">Intellectual Property</option>
                    <option value="real_estate">Real Estate</option>
                    <option value="family">Family Law</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[13px] font-medium text-[#E4E4E7]">Company Size</label>
                  <select 
                    className="w-full bg-[#18181B] border border-[#27272A] text-white text-[14px] rounded-lg px-4 py-2.5 focus:outline-none focus:border-[#F97316]/50 focus:ring-1 focus:ring-[#F97316]/50 transition-all appearance-none"
                    defaultValue="1-10"
                  >
                    <option value="1-10">1-10 Employees</option>
                    <option value="11-50">11-50 Employees</option>
                    <option value="51-200">51-200 Employees</option>
                    <option value="201+">201+ Employees</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[13px] font-medium text-[#E4E4E7]">Workspace Description (Internal)</label>
                <textarea 
                  name="description"
                  defaultValue={organization.description || ''}
                  rows={3}
                  className="w-full bg-[#18181B] border border-[#27272A] text-white text-[14px] rounded-lg px-4 py-2.5 focus:outline-none focus:border-[#F97316]/50 focus:ring-1 focus:ring-[#F97316]/50 transition-all resize-none"
                  placeholder="E.g., Primary workspace for the London office."
                />
              </div>

            </div>
          </div>
          <div className="bg-[#050505] p-4 px-6 md:px-8 border-t border-[#1F1F1F] flex justify-between items-center">
            <button type="button" className="text-red-500 hover:text-red-400 text-[13px] font-medium transition-colors">
              Delete Workspace
            </button>
            <button 
              type="submit" 
              disabled={isPending}
              className="px-5 py-2.5 bg-[#F97316] hover:bg-[#EA580C] text-white rounded-lg text-[13px] font-medium transition-colors shadow-[0_0_15px_rgba(249,115,22,0.2)] disabled:opacity-50"
            >
              {isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
