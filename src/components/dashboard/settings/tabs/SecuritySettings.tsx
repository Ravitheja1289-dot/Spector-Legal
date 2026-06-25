'use client';

import { Shield, Smartphone, Key, Monitor, Activity } from 'lucide-react';

export default function SecuritySettings() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-xl font-semibold text-white tracking-tight flex items-center gap-2">
          <Shield className="w-5 h-5 text-[#F97316]" />
          Security Settings
        </h2>
        <p className="text-[#A1A1AA] text-[13px] mt-1">Manage passwords, 2FA, and active sessions.</p>
      </div>

      <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl overflow-hidden">
        <div className="p-6 md:p-8 space-y-8">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-8 border-b border-[#1F1F1F]">
            <div>
              <h3 className="text-[14px] font-semibold text-white flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-[#A1A1AA]" />
                Two-Factor Authentication
              </h3>
              <p className="text-[#A1A1AA] text-[13px] mt-1">Add an extra layer of security to your account.</p>
            </div>
            <button className="px-4 py-2 bg-[#1F1F1F] hover:bg-[#27272A] border border-[#333333] text-white rounded-lg text-[13px] font-medium transition-colors">
              Enable 2FA
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-8 border-b border-[#1F1F1F]">
            <div>
              <h3 className="text-[14px] font-semibold text-white flex items-center gap-2">
                <Key className="w-4 h-4 text-[#A1A1AA]" />
                Password Management
              </h3>
              <p className="text-[#A1A1AA] text-[13px] mt-1">Update your password or reset it if forgotten.</p>
            </div>
            <button className="px-4 py-2 bg-[#1F1F1F] hover:bg-[#27272A] border border-[#333333] text-white rounded-lg text-[13px] font-medium transition-colors">
              Change Password
            </button>
          </div>

          <div>
            <h3 className="text-[14px] font-semibold text-white flex items-center gap-2 mb-4">
              <Monitor className="w-4 h-4 text-[#A1A1AA]" />
              Active Sessions
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-[#18181B] border border-[#27272A] rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#1F1F1F] flex items-center justify-center text-[#A1A1AA]">
                    <Monitor className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[13px] font-medium text-white">Windows • Chrome</p>
                    <p className="text-[11px] text-[#A1A1AA]">New York, USA • Current Session</p>
                  </div>
                </div>
                <span className="text-[11px] font-medium text-green-500 bg-green-500/10 px-2 py-1 rounded">Active</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-[#18181B] border border-[#27272A] rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#1F1F1F] flex items-center justify-center text-[#A1A1AA]">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[13px] font-medium text-white">iPhone 14 Pro • Safari</p>
                    <p className="text-[11px] text-[#A1A1AA]">New York, USA • Last seen 2 hours ago</p>
                  </div>
                </div>
                <button className="text-[12px] font-medium text-[#F97316] hover:text-[#EA580C] transition-colors">
                  Revoke
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
