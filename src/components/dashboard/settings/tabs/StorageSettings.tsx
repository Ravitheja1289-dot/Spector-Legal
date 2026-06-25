'use client';

import { HardDrive, FileText, Database } from 'lucide-react';

export default function StorageSettings() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-xl font-semibold text-white tracking-tight">Storage & Data</h2>
        <p className="text-[#A1A1AA] text-[13px] mt-1">Manage workspace storage limits and recent uploads.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#0A0A0A] border border-[#1F1F1F] p-6 rounded-xl space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#1F1F1F] border border-[#333333] flex items-center justify-center text-[#F97316]">
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[13px] font-medium text-white">Storage Usage</p>
              <p className="text-[11px] text-[#A1A1AA]">42.5 GB of 100 GB used</p>
            </div>
          </div>
          <div className="w-full bg-[#18181B] rounded-full h-2 border border-[#27272A] overflow-hidden">
            <div className="bg-[#F97316] h-2 rounded-full" style={{ width: '42.5%' }}></div>
          </div>
          <p className="text-[11px] text-[#A1A1AA] text-right">42% Capacity</p>
        </div>

        <div className="bg-[#0A0A0A] border border-[#1F1F1F] p-6 rounded-xl flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-[#1F1F1F] border border-[#333333] flex items-center justify-center text-[#A1A1AA]">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[13px] font-medium text-white">Total Documents</p>
            <p className="text-2xl font-semibold text-white tracking-tight mt-1">1,248</p>
          </div>
        </div>
      </div>

      <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#1F1F1F] bg-[#050505]">
          <h3 className="text-[14px] font-semibold text-white">Largest Documents</h3>
        </div>
        <div className="divide-y divide-[#1F1F1F]">
          {[
            { name: 'Acquisition_Master_Agreement_v4.pdf', size: '24.5 MB', date: 'Oct 24, 2023' },
            { name: 'Evidence_Bundle_Smith_vs_State.zip', size: '112.8 MB', date: 'Oct 21, 2023' },
            { name: 'Financial_Disclosures_Q3.pdf', size: '18.2 MB', date: 'Oct 18, 2023' },
          ].map((file, i) => (
            <div key={i} className="p-4 flex items-center justify-between hover:bg-[#FFFFFF]/5 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded bg-[#1F1F1F] border border-[#333333] flex items-center justify-center">
                  <FileText className="w-4 h-4 text-[#A1A1AA]" />
                </div>
                <div>
                  <p className="text-[13px] font-medium text-white truncate max-w-[200px] sm:max-w-xs">{file.name}</p>
                  <p className="text-[11px] text-[#A1A1AA]">{file.date}</p>
                </div>
              </div>
              <div className="text-[12px] font-medium text-[#E4E4E7] bg-[#18181B] border border-[#27272A] px-2 py-1 rounded-md">
                {file.size}
              </div>
            </div>
          ))}
        </div>
        <div className="p-4 border-t border-[#1F1F1F] bg-[#050505] flex justify-center">
          <button className="text-[12px] font-medium text-[#F97316] hover:text-[#EA580C] transition-colors">
            View All Files
          </button>
        </div>
      </div>
    </div>
  );
}
