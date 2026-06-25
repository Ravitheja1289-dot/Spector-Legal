import Link from 'next/link';
import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import { notFound } from 'next/navigation';
import { 
  ArrowLeft, Briefcase, FileText, Calendar, 
  ShieldAlert, BookOpen, MessageSquare, Clock, Users,
  CheckCircle2, AlertTriangle, FileWarning, HelpCircle, ExternalLink, ChevronDown
} from 'lucide-react';
import { format } from 'date-fns';
import DeleteDocumentButton from '@/components/dashboard/DeleteDocumentButton';
import EditableFilename from '@/components/dashboard/EditableFilename';
import Notepad from '@/components/dashboard/Notepad';
import CollapsibleCard from '@/components/dashboard/CollapsibleCard';
import DocumentPreviewModal from '@/components/dashboard/DocumentPreviewModal';
import { deleteDocument } from '@/app/dashboard/documents/actions';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return { title: `Case Details | Specter Legal OS` };
}

export default async function MatterDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  // Fetch Case details
  const { data: matter, error: matterError } = await supabase
    .from('matters')
    .select('*')
    .eq('id', id)
    .single();

  if (matterError || !matter) {
    return (
      <div className="p-8 text-center bg-[#0A0A0A] border border-red-900/50 rounded-xl m-8">
        <h2 className="text-xl font-bold text-red-500 mb-2">Matter Not Found or Access Denied</h2>
        <p className="text-[#A1A1AA] mb-4">We couldn't retrieve this matter. It may have been deleted, or you might not have permission to view it.</p>
        <pre className="text-left bg-black p-4 rounded text-xs text-red-400 overflow-auto border border-[#1F1F1F]">
          {JSON.stringify(matterError || { message: 'Matter is null' }, null, 2)}
        </pre>
        <div className="mt-6 text-[#71717A] text-xs">
          Case ID: {id}<br/>
          Current User ID: {(await supabase.auth.getUser()).data.user?.id || 'Not logged in'}
        </div>
        <Link href="/dashboard/matters" className="mt-6 inline-block px-4 py-2 bg-[#F97316] text-white rounded-lg font-medium">
          Return to Cases
        </Link>
      </div>
    );
  }

  // Fetch Documents
  const { data: documents, error: documentsError } = await supabase
    .from('documents')
    .select('*')
    .eq('matter_id', id)
    .order('created_at', { ascending: false });

  // Fetch AI Summary
  const { data: summary, error: summaryError } = await supabase
    .from('matter_summaries')
    .select('*')
    .eq('matter_id', id)
    .single();

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <Link href="/dashboard/matters" className="inline-flex items-center gap-2 text-[13px] text-[#F97316] hover:text-[#F97316]/80 transition-colors w-fit mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Cases
        </Link>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white mb-2">{matter.title}</h1>
            <div className="flex items-center gap-3 mb-3">
              <span className="px-2.5 py-1 bg-[#F97316]/10 text-[#F97316] text-xs font-semibold rounded-md border border-[#F97316]/20">
                {matter.matter_type || 'General'}
              </span>
            </div>
            <p className="text-[#A1A1AA] text-lg max-w-3xl leading-relaxed">{matter.description}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Main Content Column */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Executive Summary */}
          {summary?.executive_summary && (
            <section className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl overflow-hidden shadow-xl">
              <div className="p-4 border-b border-[#1F1F1F] bg-[#050505] flex items-center gap-2">
                <SparklesIcon className="w-5 h-5 text-[#F97316]" />
                <h2 className="text-lg font-semibold text-white">AI Executive Summary</h2>
              </div>
              <div className="p-6">
                <p className="text-[#E4E4E7] leading-relaxed whitespace-pre-wrap text-[15px]">
                  {summary.executive_summary}
                </p>
              </div>
            </section>
          )}

          {/* Legal References */}
          <CollapsibleCard title="Legal References" icon={<BookOpen className="w-5 h-5 text-blue-400" />} defaultOpen={false}>
            <div className="p-5 space-y-3">
              {summary?.legal_references && summary.legal_references.length > 0 ? (
                summary.legal_references.map((ref: string, i: number) => (
                  <div key={i} className="flex gap-3 items-start bg-[#18181B] border border-[#27272A] p-3 rounded-lg">
                    <FileWarning className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                    <p className="text-[13px] text-[#E4E4E7]">{ref}</p>
                  </div>
                ))
              ) : (
                <p className="text-[#A1A1AA] text-[13px]">No key legal references found.</p>
              )}
            </div>
          </CollapsibleCard>

          {/* Documents Table */}
          <section className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl overflow-hidden shadow-xl">
            <div className="p-4 border-b border-[#1F1F1F] bg-[#050505] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#F97316]" />
                <h2 className="text-lg font-semibold text-white">Case Documents</h2>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold bg-[#1F1F1F] text-[#A1A1AA] px-2.5 py-1 rounded-full border border-[#333333]">
                  {documents?.length || 0} Files
                </span>
                <Link 
                  href={`/dashboard/documents/upload?matter_id=${id}`}
                  className="flex items-center gap-2 px-3 py-1.5 bg-[#F97316] hover:bg-[#EA580C] text-white text-xs rounded-lg font-medium transition-colors"
                >
                  Upload
                </Link>
              </div>
            </div>
            <div className="divide-y divide-[#1F1F1F]">
              {documents && documents.length > 0 ? (
                documents.map((doc) => {
                  const docUrl = supabase.storage.from('matter-documents').getPublicUrl(doc.storage_path).data.publicUrl;
                  return (
                  <div key={doc.id} className="p-4 flex items-center justify-between hover:bg-[#FFFFFF]/5 transition-colors group cursor-pointer">
                    <Link 
                      href={`?previewUrl=${encodeURIComponent(docUrl)}&previewName=${encodeURIComponent(doc.filename)}`}
                      className="flex items-center gap-4 flex-1"
                      scroll={false}
                    >
                      <div className="w-10 h-10 rounded-lg bg-[#1F1F1F] border border-[#333333] flex items-center justify-center shrink-0 group-hover:border-[#F97316]/50 transition-colors">
                        <FileText className="w-5 h-5 text-[#E4E4E7] group-hover:text-[#F97316] transition-colors" />
                      </div>
                      <div>
                        <div>
                          <EditableFilename 
                            documentId={doc.id}
                            initialFilename={doc.filename}
                            textClassName="text-[13px] font-medium text-white truncate block max-w-[250px] group-hover:text-[#F97316] transition-colors"
                          />
                        </div>
                        <p className="text-xs text-[#A1A1AA] mt-0.5">Uploaded {format(new Date(doc.created_at), 'MMM d, yyyy')}</p>
                      </div>
                    </Link>
                    <div className="flex items-center gap-4">
                      <span className={`text-xs px-2.5 py-1 rounded-md font-medium border ${
                        doc.status === 'processed' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 
                        doc.status === 'failed' ? 'bg-red-500/10 text-red-500 border-red-500/20' : 
                        'bg-blue-500/10 text-blue-500 border-blue-500/20'
                      }`}>
                        {doc.status}
                      </span>
                      <Link href={`?chat=${doc.id}&docName=${encodeURIComponent(doc.filename)}`} className="text-[#A1A1AA] hover:text-[#F97316] transition-colors" title="Chat with Document">
                        <MessageSquare className="w-4 h-4" />
                      </Link>
                      <a 
                        href={supabase.storage.from('matter-documents').getPublicUrl(doc.storage_path).data.publicUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#A1A1AA] hover:text-[#3B82F6] transition-colors"
                        title="Open in new tab"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                      <DeleteDocumentButton 
                        id={doc.id} 
                        storagePath={doc.storage_path} 
                        deleteDocumentAction={deleteDocument} 
                      />
                    </div>
                  </div>
                )})
              ) : (
                <div className="p-8 text-center text-[#A1A1AA]">No documents uploaded to this matter.</div>
              )}
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            {/* Client Info */}
            <CollapsibleCard title="Client Information" icon={<Users className="w-4 h-4 text-[#A1A1AA]" />}>
              <div className="p-5">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-full bg-[#1F1F1F] border border-[#333333] flex items-center justify-center text-lg font-bold text-white uppercase">
                    {matter.client_name ? matter.client_name.substring(0, 2) : '??'}
                  </div>
                  <div>
                    <h3 className="text-white font-medium">{matter.client_name || 'Unassigned'}</h3>
                    <p className="text-[13px] text-[#A1A1AA]">Client</p>
                  </div>
                </div>
              </div>
            </CollapsibleCard>

            {/* Timeline */}
            <CollapsibleCard title="Important Dates" icon={<Calendar className="w-4 h-4 text-[#F97316]" />}>
              <div className="p-5">
                {summary?.important_dates && summary.important_dates.length > 0 ? (
                  <div className="space-y-5 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-[#333333] before:to-transparent">
                    {summary.important_dates.map((dateEvent: string, i: number) => {
                      const parts = dateEvent.split(':');
                      const date = parts.length > 1 ? parts[0].trim() : '';
                      const event = parts.length > 1 ? parts.slice(1).join(':').trim() : dateEvent;
                      
                      return (
                        <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                          <div className="flex items-center justify-center w-4 h-4 rounded-full border-2 border-[#0A0A0A] bg-[#F97316] shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10"></div>
                          <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)] bg-[#18181B] border border-[#27272A] p-3 rounded-lg shadow">
                            {date && <span className="font-semibold text-[#F97316] text-xs uppercase tracking-wide block mb-1">{date}</span>}
                            <p className="text-[13px] text-[#E4E4E7]">{event}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-[#A1A1AA] text-[13px] text-center py-4">No critical timeline events extracted.</p>
                )}
              </div>
            </CollapsibleCard>
          </div>

        </div>

        {/* Sidebar Column */}
        <div className="space-y-6">
          <div className="sticky top-6 h-[calc(100vh-120px)]">
            <Notepad matterId={id} />
          </div>
        </div>
      </div>

      {/* Suggested Questions - Full Width */}
      <section className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl overflow-hidden shadow-xl mt-6">
        <div className="p-4 border-b border-[#1F1F1F] bg-[#050505]">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#F97316]" />
            Suggested AI Questions
          </h2>
        </div>
        <div className="p-5">
          {summary?.suggested_questions && summary.suggested_questions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {summary.suggested_questions.map((q: string, i: number) => (
                <Link 
                  key={i} 
                  href={`?chatq=${encodeURIComponent(q)}`} 
                  className="w-full text-left bg-[#18181B] hover:bg-[#27272A] border border-[#27272A] transition-all p-4 rounded-lg flex items-start gap-3 group shadow-sm hover:shadow-md"
                >
                  <MessageSquare className="w-5 h-5 text-[#A1A1AA] group-hover:text-[#F97316] shrink-0 transition-colors" />
                  <p className="text-[14px] text-[#E4E4E7] group-hover:text-white transition-colors leading-relaxed">{q}</p>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-[#A1A1AA] text-[13px] text-center py-4">No suggested questions available.</p>
          )}
        </div>
      </section>
      <DocumentPreviewModal />
    </div>
  );
}

function SparklesIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
      <path d="M5 3v4" />
      <path d="M19 17v4" />
      <path d="M3 5h4" />
      <path d="M17 19h4" />
    </svg>
  );
}
