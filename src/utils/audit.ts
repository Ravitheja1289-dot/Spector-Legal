import { SupabaseClient } from '@supabase/supabase-js';

export async function logAuditAction(
  supabase: SupabaseClient,
  action: string,
  organization_id: string,
  resource_type?: string,
  resource_id?: string,
  details?: Record<string, any>
) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    await supabase.from('audit_logs').insert({
      organization_id,
      user_id: user?.id,
      action,
      resource_type,
      resource_id,
      details,
    });
  } catch (error) {
    console.error('Failed to write audit log:', error);
  }
}
