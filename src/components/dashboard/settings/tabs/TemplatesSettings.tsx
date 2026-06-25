'use client';

import { FileText, Upload, Clock, Activity } from 'lucide-react';

export default function TemplatesSettings() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white tracking-tight">Template Configuration</h2>
          <p className="text-[#A1A1AA] text-[13px] mt-1">Manage custom firm templates and logic routing.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-[#1F1F1F] hover:bg-[#27272A] border border-[#333333] text-white rounded-lg text-[13px] font-medium transition-colors">
          <Upload className="w-4 h-4" />
          Upload Template
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#0A0A0A] border border-[#1F1F1F] p-6 rounded-xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-[#F97316]/10 flex items-center justify-center text-[#F97316]">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[13px] text-[#A1A1AA]">Active Templates</p>
            <p className="text-2xl font-semibold text-white tracking-tight">24</p>
          </div>
        </div>
        <div className="bg-[#0A0A0A] border border-[#1F1F1F] p-6 rounded-xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-[#1F1F1F] border border-[#333333] flex items-center justify-center text-white">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[13px] text-[#A1A1AA]">Monthly Generations</p>
            <p className="text-2xl font-semibold text-white tracking-tight">142</p>
          </div>
        </div>
        <div className="bg-[#0A0A0A] border border-[#1F1F1F] p-6 rounded-xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-[#1F1F1F] border border-[#333333] flex items-center justify-center text-white">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[13px] text-[#A1A1AA]">Hours Saved</p>
            <p className="text-2xl font-semibold text-white tracking-tight">47.5</p>
          </div>
        </div>
      </div>

      <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#1F1F1F] bg-[#050505]">
          <h3 className="text-[14px] font-semibold text-white">Recent Template Activity</h3>
        </div>
        <div className="divide-y divide-[#1F1F1F]">
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-4 flex items-center justify-between hover:bg-[#FFFFFF]/5 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded bg-[#1F1F1F] border border-[#333333] flex items-center justify-center">
                  <FileText className="w-4 h-4 text-[#A1A1AA]" />
                </div>
                <div>
                  <p className="text-[13px] font-medium text-white">Non-Disclosure Agreement (Mutual)</p>
                  <p className="text-[11px] text-[#A1A1AA]">Updated by John Doe</p>
                </div>
              </div>
              <div className="text-[11px] text-[#71717A]">2 hours ago</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
