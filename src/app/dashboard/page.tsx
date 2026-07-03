import Link from 'next/link';
import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import { FileText, Briefcase, Plus, Upload, Clock, AlertCircle, Users, ExternalLink } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import EditableFilename from '@/components/dashboard/EditableFilename';
import UsageProgress from '@/components/dashboard/UsageProgress';
import NewCaseButton from '@/components/dashboard/NewCaseButton';
import { isLimitReached, getLimit } from '@/utils/limits';

export default async function DashboardHome() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data: { user } } = await supabase.auth.getUser();

  // Fetch recent matters
  const { data: matters } = await supabase
    .from('matters')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(4);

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

  // Fetch recent documents
  const { data: documents } = await supabase
    .from('documents')
    .select('id, filename, created_at, status, matter_id, storage_path, matters(title)')
    .order('created_at', { ascending: false })
    .limit(5);

  // Fetch recent AI insights (from matter_summaries)
  const { data: insights } = await supabase
    .from('matter_summaries')
    .select('id, matter_id, legal_references, created_at, matters(title)')
    .order('created_at', { ascending: false })
    .limit(3);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Welcome Header & Quick Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Good evening, {user?.user_metadata?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'User'}.</h1>
          <p className="text-muted-foreground text-[13px] mt-1">You have {matters?.length || 0} active cases requiring attention.</p>
        </div>
        <div className="flex gap-3">
          <Link 
            href="/dashboard/documents/upload" 
            className="flex items-center gap-2 px-3 py-2 bg-muted hover:-translate-y-[1px] hover:shadow-md hover:ring-1 hover:ring-foreground/20 transition-all duration-300 text-foreground rounded-lg text-[13px] font-medium transition-colors border border-input"
          >
            <Upload className="w-4 h-4" />
            Upload Document
          </Link>
          <NewCaseButton canCreate={canCreateCase} currentCount={actualCasesCount} limit={getLimit(tier, 'cases')} />
        </div>
      </div>

      <UsageProgress />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Main Column */}
        <div className="lg:col-span-2 space-y-5">
          {/* Active Cases */}
          <section className="bg-card border border-border rounded-xl overflow-hidden transition-all duration-300 hover:border-ring hover:shadow-md">
            <div className="p-4 border-b border-border flex justify-between items-center bg-background">
              <h2 className="text-[15px] font-semibold text-foreground flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-primary" />
                Active Cases
              </h2>
              <Link href="/dashboard/matters" className="text-[13px] text-primary hover:text-primary font-medium">View all</Link>
            </div>
            <div className="divide-y divide-border">
              {matters && matters.length > 0 ? (
                matters.map((matter) => (
                  <Link href={`/dashboard/matters/${matter.id}`} key={matter.id} className="p-4 flex items-start justify-between hover:bg-muted/50 transition-all hover:pl-5 block group">
                    <div>
                      <h3 className="text-foreground text-[14px] font-medium mb-1">{matter.title}</h3>
                      <div className="flex items-center gap-3 text-[13px] text-muted-foreground">
                        <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {matter.client_name || 'No Client'}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {formatDistanceToNow(new Date(matter.created_at))} ago</span>
                      </div>
                    </div>
                    <div className="bg-muted text-muted-foreground text-[11px] px-2 py-0.5 rounded-md font-medium">
                      {matter.matter_type || 'General'}
                    </div>
                  </Link>
                ))
              ) : (
                <div className="p-8 text-center text-muted-foreground">No active cases found.</div>
              )}
            </div>
          </section>

          {/* Recent Documents */}
          <section className="bg-card border border-border rounded-xl overflow-hidden transition-all duration-300 hover:border-ring hover:shadow-md">
            <div className="p-4 border-b border-border flex justify-between items-center bg-background">
              <h2 className="text-[15px] font-semibold text-foreground flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" />
                Recent Documents
              </h2>
              <Link href="/dashboard/documents" className="text-[13px] text-primary hover:text-primary font-medium">View all</Link>
            </div>
            <div className="divide-y divide-border">
              {documents && documents.length > 0 ? (
                documents.map((doc) => (
                  <div key={doc.id} className="p-3.5 flex items-center justify-between hover:bg-muted/50 transition-all hover:pl-4 group">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center shrink-0 border border-input">
                        <FileText className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div className="truncate flex flex-col">
                        <EditableFilename 
                          documentId={doc.id}
                          initialFilename={doc.filename}
                          textClassName="text-foreground text-[14px] font-medium truncate"
                        />
                        <p className="text-[12px] text-muted-foreground truncate">{(doc.matters as any)?.title || 'Unknown Case'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className={`text-[11px] px-2 py-0.5 rounded-md font-medium ${
                        doc.status === 'processed' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 
                        doc.status === 'failed' ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 
                        'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                      }`}>
                        {doc.status}
                      </span>
                      <a 
                        href={`/api/documents/download?path=${encodeURIComponent(doc.storage_path)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-blue-500 transition-colors"
                        title="Open in new tab"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <span className="text-[11px] text-muted-foreground hidden sm:block">
                        {formatDistanceToNow(new Date(doc.created_at))} ago
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-muted-foreground">No documents uploaded yet.</div>
              )}
            </div>
          </section>
        </div>

        {/* Side Column */}
        <div className="space-y-5">
          
          {/* Key Legal References */}
          <section className="bg-card border border-border rounded-xl overflow-hidden transition-all duration-300 hover:border-ring hover:shadow-md">
            <div className="p-4 border-b border-border bg-background">
              <h2 className="text-[15px] font-semibold text-foreground flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-400" />
                Key Legal References
              </h2>
            </div>
            <div className="p-4 space-y-3">
              {insights && insights.length > 0 ? (
                insights.map((insight) => (
                  <div key={insight.id} className="bg-card border border-input rounded-lg p-3.5 relative overflow-hidden group transition-all duration-300 hover:-translate-y-[1px] hover:shadow-md hover:border-ring">
                    <div className="absolute top-0 left-0 w-1 h-full bg-blue-400"></div>
                    <Link href={`/dashboard/matters/${insight.matter_id}`} className="block">
                      <h4 className="text-[11px] font-semibold text-blue-400 uppercase tracking-wider mb-1.5">
                        {(insight.matters as any)?.title}
                      </h4>
                      <p className="text-[13px] text-muted-foreground line-clamp-3 leading-relaxed">
                        {insight.legal_references && insight.legal_references.length > 0 ? insight.legal_references[0] : 'No legal references found.'}
                      </p>
                    </Link>
                  </div>
                ))
              ) : (
                <div className="text-center text-muted-foreground text-[13px] py-4">No recent insights generated.</div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

// Need to import Users icon, I forgot it in the lucide-react import
