import Link from 'next/link';
import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import { FileText, Search, Filter, Upload, MessageSquare, ExternalLink } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import DeleteDocumentButton from '@/components/dashboard/DeleteDocumentButton';
import EditableFilename from '@/components/dashboard/EditableFilename';
import UsageProgress from '@/components/dashboard/UsageProgress';
import { deleteDocument } from './actions';

export const metadata = {
  title: 'Documents | Specter Legal OS',
};

export default async function DocumentsPage() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data: documents } = await supabase
    .from('documents')
    .select('*, matters(title)')
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground flex items-center gap-3">
            <FileText className="w-8 h-8 text-primary" />
            Document Library
          </h1>
          <p className="text-muted-foreground mt-1">Access all uploaded case files, evidence, and contracts.</p>
        </div>
        <Link 
          href="/dashboard/documents/upload" 
          className="flex items-center gap-2 px-4 py-2.5 bg-muted hover:-translate-y-[1px] hover:shadow-md hover:ring-1 hover:ring-foreground/20 transition-all duration-300 border border-input text-foreground rounded-lg font-medium transition-colors"
        >
          <Upload className="w-4 h-4" />
          Upload Document
        </Link>
      </div>
      
      <div className="w-full">
        <UsageProgress />
      </div>

      <div className="bg-muted border border-border rounded-xl overflow-hidden shadow-2xl">
        {/* Toolbar */}
        <div className="p-4 border-b border-border bg-background flex flex-col sm:flex-row gap-4 justify-between">
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search documents by name or case..." 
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
                <th className="p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">File Name</th>
                <th className="p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Associated Case</th>
                <th className="p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Size</th>
                <th className="p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Date Added</th>
                <th className="p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {documents && documents.length > 0 ? (
                documents.map((doc) => (
                  <tr key={doc.id} className="hover:bg-muted/50 transition-colors group">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded bg-muted border border-input flex items-center justify-center shrink-0">
                          <FileText className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <EditableFilename 
                          documentId={doc.id}
                          initialFilename={doc.filename}
                          textClassName="font-medium text-[13px] text-foreground max-w-[200px] truncate block"
                        />
                      </div>
                    </td>
                    <td className="p-4">
                      <Link href={`/dashboard/matters/${doc.matter_id}`} className="text-[13px] text-muted-foreground hover:text-primary transition-colors underline-offset-4 hover:underline line-clamp-1 max-w-[200px]">
                        {(doc.matters as any)?.title || 'Unknown Case'}
                      </Link>
                    </td>
                    <td className="p-4">
                      <span className="text-[13px] text-muted-foreground">
                        {(doc.size / 1024 / 1024).toFixed(2)} MB
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium border ${
                        doc.status === 'processed' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 
                        doc.status === 'failed' ? 'bg-red-500/10 text-red-500 border-red-500/20' : 
                        'bg-blue-500/10 text-blue-500 border-blue-500/20'
                      }`}>
                        {doc.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="text-[13px] text-muted-foreground">
                        {format(new Date(doc.created_at), 'MMM d, yyyy')}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {formatDistanceToNow(new Date(doc.created_at))} ago
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <a 
                          href={`/api/documents/download?path=${encodeURIComponent(doc.storage_path)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 text-muted-foreground hover:text-blue-500 hover:bg-[#3B82F6]/10 rounded-lg transition-colors group-hover:opacity-100 opacity-50 sm:opacity-100"
                          title="Open in new tab"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                        <Link href={`?chat=${doc.id}&docName=${encodeURIComponent(doc.filename)}`} className="p-2 text-muted-foreground hover:text-primary hover:bg-muted rounded-lg transition-colors group-hover:opacity-100 opacity-50 sm:opacity-100" title="Chat with Document">
                          <MessageSquare className="w-4 h-4" />
                        </Link>
                        <DeleteDocumentButton 
                          id={doc.id} 
                          storagePath={doc.storage_path} 
                          deleteDocumentAction={deleteDocument} 
                        />
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground">
                    No documents uploaded yet.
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
