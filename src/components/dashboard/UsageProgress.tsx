import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import Link from 'next/link';
import { Zap } from 'lucide-react';
import { LIMITS } from '@/utils/limits';
export default async function UsageProgress() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  // Get organization
  const { data: orgMember } = await supabase
    .from('organization_members')
    .select('organization_id')
    .eq('user_id', user.id)
    .single();

  const orgId = orgMember?.organization_id;

  // Get subscription
  let subData = null;
  if (orgId) {
    const res = await supabase
      .from('subscriptions')
      .select('tier')
      .eq('organization_id', orgId)
      .single();
    subData = res.data;
  }

  const tier = subData?.tier || 'free';

  // Get usage
  let usageDataResponse = null;
  if (orgId) {
    const res = await supabase
      .from('organization_usage')
      .select('*')
      .eq('organization_id', orgId)
      .single();
    usageDataResponse = res.data;
  }

  const usageData = usageDataResponse || {
    documents_processed_count: 0,
    chat_messages_count: 0,
    cases_count: 0,
    last_reset_date: new Date().toISOString(),
  };

  // Lazy month check for UI
  const now = new Date();
  const lastReset = new Date(usageData.last_reset_date || now.toISOString());
  if (lastReset.getMonth() !== now.getMonth() || lastReset.getFullYear() !== now.getFullYear()) {
    usageData.chat_messages_count = 0;
  }

  let actualCasesCount = usageData.cases_count;
  let actualDocsCount = usageData.documents_processed_count;

  if (orgId) {
    // Fetch live cases count
    const { count: casesCount } = await supabase
      .from('matters')
      .select('*', { count: 'exact', head: true })
      .eq('organization_id', orgId);
      
    if (casesCount !== null) actualCasesCount = casesCount;

    // Fetch live documents count
    const { count: docsCount } = await supabase
      .from('documents')
      .select('*, matters!inner(organization_id)', { count: 'exact', head: true })
      .eq('matters.organization_id', orgId);
      
    if (docsCount !== null) actualDocsCount = docsCount;
  }

  const currentLimits = LIMITS[tier as keyof typeof LIMITS] || LIMITS.free;
  
  const docsPercent = typeof currentLimits.documents === 'number' 
    ? Math.min(100, Math.round((actualDocsCount / currentLimits.documents) * 100))
    : 0;
    
  const chatPercent = typeof currentLimits.chat === 'number'
    ? Math.min(100, Math.round((usageData.chat_messages_count / currentLimits.chat) * 100))
    : 0;
    
  const casesPercent = typeof currentLimits.cases === 'number'
    ? Math.min(100, Math.round((actualCasesCount / currentLimits.cases) * 100))
    : 0;

  return (
    <div className="w-full mb-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            Workspace Usage
          </h2>
          <p className="text-muted-foreground text-sm mt-1">You are currently on the <strong className="text-foreground">{tier.charAt(0).toUpperCase() + tier.slice(1)} Plan</strong>.</p>
        </div>
        {tier === 'free' && (
          <Link href="/dashboard/settings?tab=billing" className="text-sm px-5 py-2.5 bg-primary hover:-translate-y-[1px] hover:shadow-md hover:ring-1 hover:ring-foreground/20 transition-all duration-300 text-primary-foreground rounded-lg font-medium transition-all shadow-[0_4px_12px_rgba(0,0,0,0.1)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.15)]">
            Upgrade to Pro
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Cases */}
        <div className="bg-background border border-border rounded-xl p-5 relative overflow-hidden group hover:border-ring transition-all duration-300 hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)] hover:-translate-y-0.5">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#111111]/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <h3 className="text-muted-foreground text-sm font-medium mb-3">Cases</h3>
          <div className="flex items-end justify-between mb-4">
            <span className="text-3xl font-bold text-foreground">{actualCasesCount}</span>
            <span className="text-sm text-muted-foreground mb-1">/ {currentLimits.cases}</span>
          </div>
          {typeof currentLimits.cases === 'number' && (
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-1000 ${casesPercent > 80 ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.6)]' : 'bg-primary shadow-[0_0_10px_rgba(0,0,0,0.2)]'}`} 
                style={{ width: `${casesPercent}%` }} 
              />
            </div>
          )}
        </div>

        {/* Documents */}
        <div className="bg-background border border-border rounded-xl p-5 relative overflow-hidden group hover:border-ring transition-all duration-300 hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)] hover:-translate-y-0.5">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#111111]/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <h3 className="text-muted-foreground text-sm font-medium mb-3">Documents Processed</h3>
          <div className="flex items-end justify-between mb-4">
            <span className="text-3xl font-bold text-foreground">{actualDocsCount}</span>
            <span className="text-sm text-muted-foreground mb-1">/ {currentLimits.documents}</span>
          </div>
          {typeof currentLimits.documents === 'number' && (
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-1000 ${docsPercent > 80 ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.6)]' : 'bg-primary shadow-[0_0_10px_rgba(0,0,0,0.2)]'}`} 
                style={{ width: `${docsPercent}%` }} 
              />
            </div>
          )}
        </div>
        
        {/* Chat Messages */}
        <div className="bg-background border border-border rounded-xl p-5 relative overflow-hidden group hover:border-ring transition-all duration-300 hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)] hover:-translate-y-0.5">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#111111]/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <h3 className="text-muted-foreground text-sm font-medium mb-3">AI Chat Messages</h3>
          <div className="flex items-end justify-between mb-4">
            <span className="text-3xl font-bold text-foreground">{usageData.chat_messages_count}</span>
            <span className="text-sm text-muted-foreground mb-1">/ {currentLimits.chat}</span>
          </div>
          {typeof currentLimits.chat === 'number' && (
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-1000 ${chatPercent > 80 ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.6)]' : 'bg-primary shadow-[0_0_10px_rgba(0,0,0,0.2)]'}`} 
                style={{ width: `${chatPercent}%` }} 
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
