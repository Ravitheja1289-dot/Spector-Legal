import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import UploadDocumentClient from './UploadDocumentClient';
import { FileText } from 'lucide-react';

export const metadata = {
  title: 'Upload Document | Specter Legal OS',
};

export default async function UploadDocumentPage() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  // Fetch available matters for the dropdown
  const { data: matters } = await supabase
    .from('matters')
    .select('id, title, client_name, matter_type, organization_id')
    .order('created_at', { ascending: false });
    
  const { data: { user } } = await supabase.auth.getUser();
  let tier = 'free';
  let actualDocsCount = 0;
  let actualStorageMb = 0;
  if (user) {
    const { data: orgMember } = await supabase.from('organization_members').select('organization_id').eq('user_id', user.id).single();
    if (orgMember && orgMember.organization_id) {
      const orgId = orgMember.organization_id;
      const { data: subData } = await supabase.from('subscriptions').select('tier').eq('organization_id', orgId).single();
      if (subData) tier = subData.tier;

      // Fetch live documents count for this org
      const { count: docsCount, data: orgDocs } = await supabase
        .from('documents')
        .select('size, matters!inner(organization_id)', { count: 'exact' })
        .eq('matters.organization_id', orgId);
        
      if (docsCount !== null) actualDocsCount = docsCount;
      if (orgDocs) {
        const totalBytes = orgDocs.reduce((acc, doc) => acc + (doc.size || 0), 0);
        actualStorageMb = totalBytes / (1024 * 1024);
      }
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground flex items-center gap-3">
          <FileText className="w-8 h-8 text-primary" />
          Upload Documents
        </h1>
        <p className="text-muted-foreground mt-2">
          Upload files to your matters. Our AI will automatically extract text, identify key information, and add it to your matter's knowledge base.
        </p>
      </div>

      <UploadDocumentClient matters={matters || []} tier={tier} actualDocsCount={actualDocsCount} actualStorageMb={actualStorageMb} />
    </div>
  );
}
