'use client';

import { useState } from 'react';
import { 
  User, 
  Building2, 
  Users, 
  FileText, 
  Sparkles, 
  HardDrive, 
  Shield, 
  Link as LinkIcon, 
  CreditCard,
  ChevronRight
} from 'lucide-react';

import ProfileSettings from './tabs/ProfileSettings';
import WorkspaceSettings from './tabs/WorkspaceSettings';
import TeamSettings from './tabs/TeamSettings';
import TemplatesSettings from './tabs/TemplatesSettings';
import AIConfigSettings from './tabs/AIConfigSettings';
import StorageSettings from './tabs/StorageSettings';
import SecuritySettings from './tabs/SecuritySettings';
import IntegrationsSettings from './tabs/IntegrationsSettings';
import BillingSettings from './tabs/BillingSettings';

const TABS = [
  { id: 'profile', label: 'Profile', icon: User, component: ProfileSettings, description: 'Manage your personal details and avatar.' },
  { id: 'workspace', label: 'Workspace', icon: Building2, component: WorkspaceSettings, description: 'Manage firm details and branding.' },
  { id: 'team', label: 'Team', icon: Users, component: TeamSettings, description: 'Manage members, roles, and invitations.' },
  { id: 'templates', label: 'Templates', icon: FileText, component: TemplatesSettings, description: 'Upload and configure firm templates.' },
  { id: 'ai-config', label: 'AI Configuration', icon: Sparkles, component: AIConfigSettings, description: 'Fine-tune AI models and drafting logic.' },
  { id: 'storage', label: 'Storage', icon: HardDrive, component: StorageSettings, description: 'Monitor document storage and uploads.' },
  { id: 'security', label: 'Security', icon: Shield, component: SecuritySettings, description: 'Manage passwords, sessions, and 2FA.' },
  { id: 'integrations', label: 'Integrations', icon: LinkIcon, component: IntegrationsSettings, description: 'Connect Google Drive, Calendar, etc.' },
  { id: 'billing', label: 'Billing', icon: CreditCard, component: BillingSettings, description: 'View plans, usage, and invoices.' },
];

export default function SettingsClient({ initialData }: { initialData: any }) {
  const [activeTabId, setActiveTabId] = useState(TABS[0].id);

  const activeTab = TABS.find(t => t.id === activeTabId) || TABS[0];
  const ActiveComponent = activeTab.component;

  return (
    <div className="flex flex-col lg:flex-row gap-8 pb-20">
      
      {/* Left Sidebar Navigation */}
      <aside className="w-full lg:w-56 shrink-0 space-y-1">
        {TABS.map((tab) => {
          const isActive = activeTabId === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTabId(tab.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all group ${
                isActive 
                  ? 'bg-[#F97316]/10 text-[#F97316] border border-[#F97316]/20' 
                  : 'text-[#A1A1AA] hover:bg-[#18181B] hover:text-white border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#F97316]' : 'text-[#71717A] group-hover:text-white transition-colors'}`} />
                {tab.label}
              </div>
              {isActive && (
                <ChevronRight className="w-3.5 h-3.5 text-[#F97316] animate-in slide-in-from-left-1" />
              )}
            </button>
          );
        })}
      </aside>

      {/* Center Content */}
      <main className="flex-1 min-w-0 max-w-4xl">
        <ActiveComponent initialData={initialData} />
      </main>

    </div>
  );
}
