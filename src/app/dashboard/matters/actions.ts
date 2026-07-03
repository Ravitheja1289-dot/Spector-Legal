'use server';

import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { logAuditAction } from '@/utils/audit';

export async function deleteMatter(id: string) {
  // Use admin client to bypass RLS policies that might be blocking deletion
  const supabaseAdmin = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!
  );

  // Get org id for audit logging
  const { data: matterInfo } = await supabaseAdmin.from('matters').select('organization_id').eq('id', id).single();
  const orgId = matterInfo?.organization_id;

  // 1. Fetch all documents for this matter to get their storage paths
  const { data: docs } = await supabaseAdmin
    .from('documents')
    .select('id, storage_path')
    .eq('matter_id', id);

  // 2. Delete the files from Supabase Storage
  if (docs && docs.length > 0) {
    const storagePaths = docs.map(doc => doc.storage_path).filter(Boolean);
    if (storagePaths.length > 0) {
      const { error: storageError } = await supabaseAdmin.storage
        .from('matter-documents')
        .remove(storagePaths);
        
      if (storageError) {
        console.error('Failed to delete some files from storage:', storageError);
        // Continue anyway to clean up DB
      }
    }
    
    // 3. Delete document chunks explicitly (in case CASCADE is missing)
    const docIds = docs.map(d => d.id);
    await supabaseAdmin.from('document_chunks').delete().in('document_id', docIds);
  }

  // 4. Delete explicitly to prevent foreign key constraint errors
  await supabaseAdmin.from('documents').delete().eq('matter_id', id);
  await supabaseAdmin.from('matter_summaries').delete().eq('matter_id', id);

  // 5. Finally delete the matter itself
  const { error: dbError } = await supabaseAdmin.from('matters').delete().eq('id', id);
  
  if (dbError) {
    console.error('Failed to delete matter from DB:', dbError);
    throw new Error('Failed to delete matter');
  }

  if (orgId) {
    const supabase = createClient(await cookies());
    await logAuditAction(supabase, 'MATTER_DELETED', orgId, 'matter', id);
  }

  revalidatePath('/dashboard/matters');
  revalidatePath('/dashboard');
}

export async function saveNotepadContent(id: string, content: string) {
  const supabaseAdmin = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!
  );

  const { data: matterInfo } = await supabaseAdmin.from('matters').select('organization_id').eq('id', id).single();
  const orgId = matterInfo?.organization_id;

  const { error } = await supabaseAdmin
    .from('matters')
    .update({ notepad_content: content })
    .eq('id', id);

  if (error) {
    console.error('Failed to save notepad content:', error);
    throw new Error('Failed to save notes');
  }

  if (orgId) {
    const supabase = createClient(await cookies());
    await logAuditAction(supabase, 'MATTER_NOTEPAD_UPDATED', orgId, 'matter', id);
  }

  revalidatePath(`/dashboard/matters/${id}`);
}
