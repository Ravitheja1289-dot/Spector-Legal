import { Settings } from 'lucide-react';
import SettingsClient from '@/components/dashboard/settings/SettingsClient';
import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Settings | Specter Legal OS',
};

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const { tab } = await searchParams;
  const initialTab = typeof tab === 'string' ? tab : 'profile';
  const supabase = createClient(await cookies());
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/login');
  }

  // Fetch Profile
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  // Fetch Organization & Role
  const { data: orgMember } = await supabase
    .from('organization_members')
    .select('role, organizations(*)')
    .eq('user_id', user.id)
    .single();

  const organization = orgMember?.organizations;
  const userRole = orgMember?.role;

  // Fetch Team Members
  let teamMembers = [];
  if (organization) {
    const { data: members } = await supabase
      .from('organization_members')
      .select('*, user_profiles(*)')
      .eq('organization_id', (organization as any).id);
    teamMembers = members || [];
  }

  // Fetch AI Settings
  let aiSettings = null;
  if (organization) {
    const { data: settings } = await supabase
      .from('ai_settings')
      .select('*')
      .eq('organization_id', (organization as any).id)
      .single();
    aiSettings = settings;
  }

  // Fetch Integrations (Optional)
  let integrations = [];
  if (organization) {
    const { data: intgs } = await supabase
      .from('integrations')
      .select('*')
      .eq('organization_id', (organization as any).id);
    integrations = intgs || [];
  }

  // Fetch Subscription
  let subscription = null;
  if (organization) {
    const { data: sub } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('organization_id', (organization as any).id)
      .single();
    subscription = sub;
  }

  // Fetch Documents for Storage
  let documents = [];
  if (organization) {
    const { data: orgMatters } = await supabase
      .from('matters')
      .select('id')
      .eq('organization_id', (organization as any).id);
    
    const matterIds = orgMatters?.map(m => m.id) || [];
    
    if (matterIds.length > 0) {
      const { data: docs } = await supabase
        .from('documents')
        .select('*')
        .in('matter_id', matterIds)
        .order('size', { ascending: false });
      documents = docs || [];
    }
  }

  // Fetch Templates
  const { data: templates } = await supabase
    .from('templates')
    .select('*')
    .order('created_at', { ascending: false });

  // Structure the initial data
  const initialData = {
    user: user,
    profile: profile || { full_name: user.email?.split('@')[0], avatar_url: '', role: 'Lawyer' },
    organization: organization || { name: 'My Workspace', description: '' },
    userRole: userRole || 'owner',
    teamMembers: teamMembers,
    aiSettings: aiSettings || { default_model: 'gpt-4o', temperature: 0.4, strict_terminology: true, plain_english_summaries: false },
    integrations: integrations,
    documents: documents || [],
    templates: templates || [],
    subscription: subscription || { tier: 'free' }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground flex items-center gap-2">
            <Settings className="w-6 h-6 text-primary" />
            Settings
          </h1>
          <p className="text-muted-foreground text-[13px] mt-1 max-w-2xl leading-relaxed">
            Manage your workspace, security, AI, integrations and firm preferences.
          </p>
        </div>
      </div>

      {/* Main Client UI */}
      <SettingsClient initialData={initialData} initialTab={initialTab} />

    </div>
  );
}
