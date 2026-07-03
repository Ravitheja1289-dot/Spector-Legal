import Link from 'next/link';
import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import { Briefcase, Search, Filter, Plus, Users, Clock, FileText } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import DeleteMatterButton from '@/components/dashboard/DeleteMatterButton';
import { deleteMatter } from './actions';
import NewCaseButton from '@/components/dashboard/NewCaseButton';
import { isLimitReached, getLimit } from '@/utils/limits';

export const metadata = {
  title: 'Cases | Specter Legal OS',
};

export default async function MattersPage() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data: matters } = await supabase
    .from('matters')
    .select('*, documents(count)')
    .order('created_at', { ascending: false });

  const { data: { user } } = await supabase.auth.getUser();
  let tier = 'free';
  let actualCasesCount = 0;

  if (user) {
    const { data: orgMember } = await supabase
      .from('organization_members')
      .select('organization_id')
      .eq('user_id', user.id)
      .single();
    
    const orgId = orgMember?.organization_id;
    
    if (orgId) {
      const { data: subData } = await supabase
        .from('subscriptions')
        .select('tier')
        .eq('organization_id', orgId)
        .single();
      if (subData) tier = subData.tier;

      const { count: casesCount } = await supabase
        .from('matters')
        .select('*', { count: 'exact', head: true })
        .eq('organization_id', orgId);
      
      if (casesCount !== null) actualCasesCount = casesCount;
    }
  }

  const canCreateCase = !isLimitReached(tier, 'cases', actualCasesCount);
  const casesLimit = getLimit(tier, 'cases');

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground flex items-center gap-3">
            <Briefcase className="w-8 h-8 text-primary" />
            Active Cases
          </h1>
          <p className="text-muted-foreground mt-1">Manage and track your open cases and legal projects.</p>
        </div>
        <NewCaseButton canCreate={canCreateCase} currentCount={actualCasesCount} limit={casesLimit} className="flex items-center gap-2 px-4 py-2.5 bg-primary hover:-translate-y-[1px] hover:shadow-md hover:ring-1 hover:ring-foreground/20 transition-all duration-300 text-primary-foreground rounded-lg font-medium transition-colors shadow-[0_4px_12px_rgba(0,0,0,0.08)]" />
      </div>

      <div className="bg-muted border border-border rounded-xl overflow-hidden shadow-2xl">
        {/* Toolbar */}
        <div className="p-4 border-b border-border bg-background flex flex-col sm:flex-row gap-4 justify-between">
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search cases by title or client..." 
              className="w-full bg-muted border border-input text-foreground text-[13px] rounded-lg pl-9 pr-4 py-2.5 focus:outline-none focus:border-ring focus:ring-1 focus:ring-ring transition-all placeholder-[#9CA3AF]"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-muted hover:bg-muted border border-input text-foreground rounded-lg font-medium transition-colors text-[13px]">
            <Filter className="w-4 h-4" />
            Filters
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-background/50">
                <th className="p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Case Title</th>
                <th className="p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Client</th>
                <th className="p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Type</th>
                <th className="p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Documents</th>
                <th className="p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Opened</th>
                <th className="p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider text-right">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {matters && matters.length > 0 ? (
                matters.map((matter) => (
                  <tr key={matter.id} className="hover:bg-muted/50 transition-colors group relative">
                    <td className="p-4">
                      <Link href={`/dashboard/matters/${matter.id}`} className="font-semibold text-foreground hover:text-primary transition-colors block after:absolute after:inset-0">
                        {matter.title}
                      </Link>
                      <div className="text-xs text-muted-foreground mt-1 line-clamp-1">{matter.description || 'No description provided'}</div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
                        <Users className="w-4 h-4 text-muted-foreground" />
                        {matter.client_name || 'N/A'}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-muted text-muted-foreground border border-input">
                        {matter.matter_type || 'General'}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
                        <FileText className="w-4 h-4" />
                        {matter.documents?.[0]?.count || 0} Files
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="text-[13px] text-muted-foreground">
                        {format(new Date(matter.created_at), 'MMM d, yyyy')}
                      </div>
                      <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3" />
                        {formatDistanceToNow(new Date(matter.created_at))} ago
                      </div>
                    </td>
                    <td className="p-4 text-right relative z-10">
                      <DeleteMatterButton id={matter.id} deleteMatterAction={deleteMatter} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="p-16">
                    <div className="flex flex-col items-center justify-center text-center">
                      <div className="w-16 h-16 rounded-2xl bg-muted/50 border border-input flex items-center justify-center mb-4">
                        <Briefcase className="w-8 h-8 text-muted-foreground" />
                      </div>
                      <h4 className="text-[14px] font-medium text-foreground mb-1">No Active Cases</h4>
                      <p className="text-muted-foreground text-[13px] max-w-[250px] mb-6">Create a new case to organize your documents and collaborate.</p>
                      <NewCaseButton canCreate={canCreateCase} currentCount={actualCasesCount} limit={casesLimit} className="flex items-center gap-2 px-4 py-2 bg-muted hover:bg-muted text-foreground border border-input rounded-lg text-[13px] font-medium transition-all hover:scale-[1.02] active:scale-95" />
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
