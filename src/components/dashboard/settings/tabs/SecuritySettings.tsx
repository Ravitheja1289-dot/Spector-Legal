'use client';

import { Shield, Smartphone, Key, Monitor, Activity } from 'lucide-react';

export default function SecuritySettings() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-xl font-semibold text-foreground tracking-tight flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" />
          Security Settings
        </h2>
        <p className="text-muted-foreground text-[13px] mt-1">Manage passwords, 2FA, and active sessions.</p>
      </div>

      <div className="bg-muted border border-border rounded-xl overflow-hidden">
        <div className="p-6 md:p-8 space-y-8">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-8 border-b border-border">
            <div>
              <h3 className="text-[14px] font-semibold text-foreground flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-muted-foreground" />
                Two-Factor Authentication
              </h3>
              <p className="text-muted-foreground text-[13px] mt-1">Add an extra layer of security to your account.</p>
            </div>
            <button className="px-4 py-2 bg-muted hover:-translate-y-[1px] hover:shadow-md hover:ring-1 hover:ring-foreground/20 transition-all duration-300 border border-input text-foreground rounded-lg text-[13px] font-medium transition-colors">
              Enable 2FA
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-8 border-b border-border">
            <div>
              <h3 className="text-[14px] font-semibold text-foreground flex items-center gap-2">
                <Key className="w-4 h-4 text-muted-foreground" />
                Password Management
              </h3>
              <p className="text-muted-foreground text-[13px] mt-1">Update your password or reset it if forgotten.</p>
            </div>
            <button className="px-4 py-2 bg-muted hover:-translate-y-[1px] hover:shadow-md hover:ring-1 hover:ring-foreground/20 transition-all duration-300 border border-input text-foreground rounded-lg text-[13px] font-medium transition-colors">
              Change Password
            </button>
          </div>

          <div>
            <h3 className="text-[14px] font-semibold text-foreground flex items-center gap-2 mb-4">
              <Monitor className="w-4 h-4 text-muted-foreground" />
              Active Sessions
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-background border border-input rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                    <Monitor className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[13px] font-medium text-foreground">Windows • Chrome</p>
                    <p className="text-[11px] text-muted-foreground">New York, USA • Current Session</p>
                  </div>
                </div>
                <span className="text-[11px] font-medium text-green-500 bg-green-500/10 px-2 py-1 rounded">Active</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-background border border-input rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[13px] font-medium text-foreground">iPhone 14 Pro • Safari</p>
                    <p className="text-[11px] text-muted-foreground">New York, USA • Last seen 2 hours ago</p>
                  </div>
                </div>
                <button className="text-[12px] font-medium text-primary hover:text-primary transition-colors">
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
