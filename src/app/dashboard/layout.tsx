import Sidebar from '@/components/dashboard/Sidebar';
import AIAssistantPanel from '@/components/dashboard/AIAssistantPanel';
import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Dashboard | Specter Legal OS',
  description: 'Manage your matters, documents, and AI insights.',
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    redirect('/');
  }

  const userName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Legal Team';
  const initials = userName
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  let tier = 'Free';
  if (user) {
    const { data: orgMember } = await supabase
      .from('organization_members')
      .select('organization_id')
      .eq('user_id', user.id)
      .single();
    
    if (orgMember?.organization_id) {
      const { data: subData } = await supabase
        .from('subscriptions')
        .select('tier')
        .eq('organization_id', orgMember.organization_id)
        .single();
      
      if (subData?.tier) {
        tier = subData.tier.charAt(0).toUpperCase() + subData.tier.slice(1);
      }
    }
  }

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* Left Navigation */}
      <Sidebar userName={userName} initials={initials} tier={tier} />

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto bg-background pt-14 md:pt-0">
        <div className="max-w-7xl mx-auto p-8">
          {children}
        </div>
      </main>

      {/* Right Persistent AI Assistant */}
      <AIAssistantPanel />
    </div>
  );
}
