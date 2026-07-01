import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import { notFound } from 'next/navigation';
import TemplateWizard from '@/components/dashboard/TemplateWizard';

export default async function DocumentStudioWizardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data: template, error } = await supabase
    .from('templates')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !template) {
    notFound();
  }

  // Fetch active matters for the "Save to Case" feature
  const { data: matters } = await supabase
    .from('matters')
    .select('id, title, client_name, description')
    .order('created_at', { ascending: false });

  return (
    <TemplateWizard template={template} matters={matters || []} />
  );
}
