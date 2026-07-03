'use client';

import { useState } from 'react';
import { 
  User, 
  Building2, 
  Users, 
  FileText, 
  Sparkles, 
  HardDrive, 
  CreditCard,
  ChevronRight
} from 'lucide-react';

import ProfileSettings from './tabs/ProfileSettings';
import TemplatesSettings from './tabs/TemplatesSettings';
import AIConfigSettings from './tabs/AIConfigSettings';
import StorageSettings from './tabs/StorageSettings';
import BillingSettings from './tabs/BillingSettings';
import ContactSettings from './tabs/ContactSettings';

const TABS = [
  { id: 'profile', label: 'Profile', icon: User, component: ProfileSettings, description: 'Manage your personal details and avatar.' },
  { id: 'templates', label: 'Templates', icon: FileText, component: TemplatesSettings, description: 'Upload and configure firm templates.' },
  { id: 'ai-config', label: 'AI Configuration', icon: Sparkles, component: AIConfigSettings, description: 'Fine-tune AI models and drafting logic.' },
  { id: 'storage', label: 'Storage', icon: HardDrive, component: StorageSettings, description: 'Monitor document storage and uploads.' },
  { id: 'billing', label: 'Billing', icon: CreditCard, component: BillingSettings, description: 'View plans, usage, and invoices.' },
  { id: 'contact', label: 'Contact Us', icon: Sparkles, component: ContactSettings, description: 'Reach out to the Specter team.' },
];

export default function SettingsClient({ initialData, initialTab = 'profile' }: { initialData: any, initialTab?: string }) {
  const [activeTabId, setActiveTabId] = useState(
    TABS.find(t => t.id === initialTab) ? initialTab : TABS[0].id
  );

  const activeTab = TABS.find(t => t.id === activeTabId) || TABS[0];
  const ActiveComponent = activeTab.component;

  return (
    <div className="flex flex-col lg:flex-row gap-8 pb-20">
      
      {/* Left Sidebar Navigation */}
      <aside className="w-full lg:w-56 shrink-0 space-y-1">
        {TABS.map((tab) => {
          const isActive = activeTabId === tab.id;
          const Icon = tab.icon;
          const isContact = tab.id === 'contact';
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTabId(tab.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all group ${
                isActive 
                  ? 'bg-muted text-primary border border-input' 
                  : isContact
                    ? 'bg-primary/5 text-primary hover:bg-primary/10 border border-primary/20 mt-4'
                    : 'text-muted-foreground hover:bg-muted hover:text-primary border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-primary transition-colors'}`} />
                {tab.label}
              </div>
              {isActive && (
                <ChevronRight className="w-3.5 h-3.5 text-primary animate-in slide-in-from-left-1" />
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
