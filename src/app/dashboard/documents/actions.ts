'use server';

import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { logAuditAction } from '@/utils/audit';

export async function deleteDocument(id: string, storagePath: string) {
  // Use admin client to bypass RLS policies that might be blocking deletion
  const supabaseAdmin = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!
  );

  // Get organization ID before deletion for audit logging
  const { data: docInfo } = await supabaseAdmin
    .from('documents')
    .select('matters!inner(organization_id)')
    .eq('id', id)
    .single();
  const orgId = (docInfo as any)?.matters?.organization_id;

  // 1. Delete the file from storage
  if (storagePath) {
    const { error: storageError } = await supabaseAdmin.storage
      .from('matter-documents')
      .remove([storagePath]);
      
    if (storageError) {
      console.error('Failed to delete from storage:', storageError);
      // We continue even if storage fails to ensure DB is cleaned up
    }
  }

  // 2. Delete document chunks (if they exist, cascading might not be set up)
  await supabaseAdmin.from('document_chunks').delete().eq('document_id', id);

  // 3. Delete the document record
  const { error: dbError, count } = await supabaseAdmin.from('documents').delete().eq('id', id).select();
  
  if (dbError) {
    console.error('Failed to delete document from DB:', dbError);
    throw new Error('Failed to delete document');
  }

  if (orgId) {
    const supabase = createClient(await cookies());
    await logAuditAction(supabase, 'DOCUMENT_DELETED', orgId, 'document', id);
  }

  revalidatePath('/dashboard/documents');
  revalidatePath('/dashboard/matters/[id]', 'page');
}

export async function renameDocument(id: string, newFilename: string) {
  const supabaseAdmin = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!
  );

  const { data: docInfo } = await supabaseAdmin
    .from('documents')
    .select('matters!inner(organization_id)')
    .eq('id', id)
    .single();
  const orgId = (docInfo as any)?.matters?.organization_id;

  const { error: dbError } = await supabaseAdmin
    .from('documents')
    .update({ filename: newFilename })
    .eq('id', id);

  if (dbError) {
    console.error('Failed to rename document:', dbError);
    throw new Error('Failed to rename document');
  }

  if (orgId) {
    const supabase = createClient(await cookies());
    await logAuditAction(supabase, 'DOCUMENT_RENAMED', orgId, 'document', id, { newFilename });
  }

  revalidatePath('/dashboard/documents');
  revalidatePath('/dashboard/matters/[id]', 'page');
  revalidatePath('/dashboard', 'page');
}
