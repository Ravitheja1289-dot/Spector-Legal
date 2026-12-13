import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import { getTemplatesCatalogClient } from '@/utils/supabase/templates';
import { notFound } from 'next/navigation';
import TemplateWizard from '@/components/dashboard/TemplateWizard';
import type { CourtTemplate, MatterOption } from '@/types/templates';

export default async function DocumentStudioWizardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const templatesClient = getTemplatesCatalogClient(supabase);

  const { data: template, error } = await templatesClient
    .from('templates')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !template) {
    notFound();
  }

  // Fetch active matters with organization_id so Storage RLS passes on Save to Case
  const { data: matters } = await supabase
    .from('matters')
    .select('id, title, client_name, description, organization_id')
    .order('created_at', { ascending: false });

  return (
    <TemplateWizard
      template={template as CourtTemplate}
      matters={(matters as MatterOption[] | null) ?? []}
    />
  );
}
