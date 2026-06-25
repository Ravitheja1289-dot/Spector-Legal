import Sidebar from '@/components/dashboard/Sidebar';
import AIAssistantPanel from '@/components/dashboard/AIAssistantPanel';
import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';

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
  const userName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Legal Team';
  const initials = userName
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <div className="flex h-screen bg-[#000000] text-white overflow-hidden">
      {/* Left Navigation */}
      <Sidebar userName={userName} initials={initials} />

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto bg-[#000000] pt-14 md:pt-0">
        <div className="max-w-7xl mx-auto p-8">
          {children}
        </div>
      </main>

      {/* Right Persistent AI Assistant */}
      <AIAssistantPanel />
    </div>
  );
}
