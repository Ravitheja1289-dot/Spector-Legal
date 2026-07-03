import { NextResponse } from 'next/server';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { logAuditAction } from '@/utils/audit';

export async function POST(req: Request) {
  try {
    const { organizationId } = await req.json();
    
    if (!organizationId) {
      return NextResponse.json({ error: 'Missing organizationId' }, { status: 400 });
    }

    const supabaseAdmin = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // List storage files
    const { data: storageFiles, error: storageError } = await supabaseAdmin.storage
      .from('matter-documents')
      .list(organizationId, {
        limit: 1000,
        offset: 0,
        sortBy: { column: 'name', order: 'asc' }
      });
      
    if (storageError) {
      console.error('Storage list error:', storageError);
      return NextResponse.json({ error: 'Failed to list storage files' }, { status: 500 });
    }

    // Query DB for docs
    const { data: dbDocs, error: dbError } = await supabaseAdmin
      .from('documents')
      .select('id, storage_path, matters!inner(organization_id)')
      .eq('matters.organization_id', organizationId);
      
    if (dbError) {
      console.error('DB query error:', dbError);
      return NextResponse.json({ error: 'Failed to query database' }, { status: 500 });
    }

    // Cross-reference
    const validStoragePaths = new Set(
      storageFiles?.map(file => `${organizationId}/${file.name}`) || []
    );

    const docsToDelete = dbDocs?.filter(
      doc => !validStoragePaths.has(doc.storage_path)
    ) || [];

    // Delete
    if (docsToDelete.length > 0) {
      const idsToDelete = docsToDelete.map(d => d.id);
      const { error: deleteError } = await supabaseAdmin
        .from('documents')
        .delete()
        .in('id', idsToDelete);
        
      if (deleteError) {
        console.error('Delete error:', deleteError);
        return NextResponse.json({ error: 'Failed to delete orphaned records' }, { status: 500 });
      }
      
      await logAuditAction(supabaseAdmin, 'DOCUMENT_CLEANUP_DELETED', organizationId, 'documents', undefined, { count: idsToDelete.length, ids: idsToDelete });
      
      return NextResponse.json({ success: true, deletedCount: idsToDelete.length });
    }

    return NextResponse.json({ success: true, deletedCount: 0 });
    
  } catch (err) {
    console.error('Cleanup route error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
