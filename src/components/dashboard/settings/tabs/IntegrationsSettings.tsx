'use client';

import { Link as LinkIcon, Database, Calendar, Mail, CheckCircle2, Cloud } from 'lucide-react';

export default function IntegrationsSettings() {
  const integrations = [
    {
      id: 'google-drive',
      name: 'Google Drive',
      description: 'Sync case files, templates, and exports directly to your secure Drive.',
      icon: <Cloud className="w-6 h-6 text-[#A1A1AA]" />,
      connected: true,
    },
    {
      id: 'google-calendar',
      name: 'Google Calendar',
      description: 'Sync case deadlines, court dates, and client meetings.',
      icon: <Calendar className="w-6 h-6 text-[#A1A1AA]" />,
      connected: false,
    },
    {
      id: 'gmail',
      name: 'Gmail / Google Workspace',
      description: 'Automatically log client communications to their respective cases.',
      icon: <Mail className="w-6 h-6 text-[#A1A1AA]" />,
      connected: false,
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white tracking-tight flex items-center gap-2">
            <LinkIcon className="w-5 h-5 text-[#F97316]" />
            Connected Apps
          </h2>
          <p className="text-[#A1A1AA] text-[13px] mt-1">Connect external tools to streamline your legal workflow.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {integrations.map((integration) => (
          <div key={integration.id} className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl p-6 flex flex-col justify-between group hover:border-[#333333] transition-colors">
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#18181B] border border-[#27272A] flex items-center justify-center mb-4">
                {integration.icon}
              </div>
              <h3 className="text-[15px] font-semibold text-white">{integration.name}</h3>
              <p className="text-[13px] text-[#A1A1AA] mt-1 mb-6 leading-relaxed">
                {integration.description}
              </p>
            </div>
            
            <div className="flex items-center justify-between pt-4 border-t border-[#1F1F1F]">
              {integration.connected ? (
                <div className="flex items-center gap-1.5 text-[12px] font-medium text-green-500">
                  <CheckCircle2 className="w-4 h-4" />
                  Connected
                </div>
              ) : (
                <div className="text-[12px] font-medium text-[#71717A]">
                  Not Connected
                </div>
              )}
              
              <button 
                className={`px-4 py-2 rounded-lg text-[12px] font-medium transition-colors ${
                  integration.connected 
                    ? 'bg-[#18181B] border border-[#27272A] text-[#A1A1AA] hover:text-white hover:bg-[#1F1F1F]' 
                    : 'bg-[#F97316] text-white hover:bg-[#EA580C] shadow-[0_0_15px_rgba(249,115,22,0.2)]'
                }`}
              >
                {integration.connected ? 'Configure' : 'Connect'}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-[#18181B] border border-[#27272A] border-dashed rounded-xl p-8 text-center mt-8">
        <Database className="w-8 h-8 text-[#333333] mx-auto mb-3" />
        <h3 className="text-[14px] font-semibold text-white">More Integrations Coming Soon</h3>
        <p className="text-[13px] text-[#A1A1AA] mt-1 max-w-sm mx-auto">
          We are currently building integrations for Clio, DocuSign, and QuickBooks. 
        </p>
      </div>
    </div>
  );
}
