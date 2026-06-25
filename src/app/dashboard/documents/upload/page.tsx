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

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-white flex items-center gap-3">
          <FileText className="w-8 h-8 text-[#F97316]" />
          Upload Documents
        </h1>
        <p className="text-[#A1A1AA] mt-2">
          Upload files to your matters. Our AI will automatically extract text, identify key information, and add it to your matter's knowledge base.
        </p>
      </div>

      <UploadDocumentClient matters={matters || []} />
    </div>
  );
}
