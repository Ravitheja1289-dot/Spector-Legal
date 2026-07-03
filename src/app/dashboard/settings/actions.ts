'use server';

import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';

export async function updateProfile(formData: FormData) {
  const supabase = createClient(await cookies());
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const fullName = formData.get('fullName') as string;
  const role = formData.get('role') as string;

  const { error } = await supabase
    .from('user_profiles')
    .upsert({ 
      id: user.id, 
      full_name: fullName, 
      role: role 
    });

  if (error) throw error;
  
  const { data: orgMember } = await supabase
    .from('organization_members')
    .select('organization_id')
    .eq('user_id', user.id)
    .single();

  if (orgMember) {
    await logAuditAction(orgMember.organization_id, user.id, 'PROFILE_UPDATED', 'user_profile', user.id);
  }

  revalidatePath('/dashboard/settings');
}

export async function updateWorkspace(formData: FormData) {
  const supabase = createClient(await cookies());
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  // Find the user's primary organization
  const { data: orgMember } = await supabase
    .from('organization_members')
    .select('organization_id, role')
    .eq('user_id', user.id)
    .in('role', ['owner', 'admin'])
    .single();

  if (!orgMember) throw new Error('No permission to update workspace');

  const name = formData.get('name') as string;
  const description = formData.get('description') as string;

  const { error } = await supabase
    .from('organizations')
    .update({ 
      name: name,
      // description field assumes added to organizations table
    })
    .eq('id', orgMember.organization_id);

  if (error) throw error;
  
  // Log audit action
  await logAuditAction(orgMember.organization_id, user.id, 'WORKSPACE_UPDATED', 'organization', orgMember.organization_id);
  
  revalidatePath('/dashboard/settings');
}

export async function updateAIConfig(formData: FormData) {
  const supabase = createClient(await cookies());
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data: orgMember } = await supabase
    .from('organization_members')
    .select('organization_id')
    .eq('user_id', user.id)
    .single();

  if (!orgMember) throw new Error('No organization found');

  const defaultModel = formData.get('defaultModel') as string;
  const temperature = parseFloat(formData.get('temperature') as string);
  const strictTerminology = formData.get('strictTerminology') === 'on';
  const plainEnglishSummaries = formData.get('plainEnglishSummaries') === 'on';

  const { error } = await supabase
    .from('ai_settings')
    .upsert({
      organization_id: orgMember.organization_id,
      default_model: defaultModel,
      temperature: temperature,
      strict_terminology: strictTerminology,
      plain_english_summaries: plainEnglishSummaries
    });

  if (error) throw error;
  
  await logAuditAction(orgMember.organization_id, user.id, 'AI_SETTINGS_UPDATED', 'ai_settings', null);
  revalidatePath('/dashboard/settings');
}

export async function removeTeamMember(memberId: string) {
  const supabase = createClient(await cookies());
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data: orgMember } = await supabase
    .from('organization_members')
    .select('organization_id')
    .eq('user_id', user.id)
    .in('role', ['owner', 'admin'])
    .single();

  if (!orgMember) throw new Error('No permission to remove members');

  const { error } = await supabase
    .from('organization_members')
    .delete()
    .eq('organization_id', orgMember.organization_id)
    .eq('user_id', memberId);

  if (error) throw error;
  
  await logAuditAction(orgMember.organization_id, user.id, 'MEMBER_REMOVED', 'user', memberId);
  revalidatePath('/dashboard/settings');
}

async function logAuditAction(orgId: string, userId: string, action: string, resourceType: string, resourceId: string | null) {
  const supabase = createClient(await cookies());
  await supabase.from('audit_logs').insert({
    organization_id: orgId,
    user_id: userId,
    action: action,
    resource_type: resourceType,
    resource_id: resourceId
  });
}

export async function upgradeSubscriptionToPro() {
  const supabase = createClient(await cookies());
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data: orgMember } = await supabase
    .from('organization_members')
    .select('organization_id')
    .eq('user_id', user.id)
    .in('role', ['owner', 'admin'])
    .single();

  if (!orgMember) throw new Error('No permission to upgrade');

  const { error } = await supabase
    .from('subscriptions')
    .upsert({ 
      organization_id: orgMember.organization_id,
      tier: 'pro', 
      status: 'active',
      updated_at: new Date().toISOString()
    });

  if (error) throw error;
  
  await logAuditAction(orgMember.organization_id, user.id, 'SUBSCRIPTION_UPGRADED', 'subscription', null);
  revalidatePath('/dashboard', 'layout');
}
