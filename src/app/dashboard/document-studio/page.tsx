import Link from 'next/link';
import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import { getTemplatesCatalogClient } from '@/utils/supabase/templates';
import { PenTool, Search, FileText, ChevronRight } from 'lucide-react';
import type { CourtTemplate } from '@/types/templates';

export default async function DocumentStudioPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q, category } = await searchParams;
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const templatesClient = getTemplatesCatalogClient(supabase);

  // Build the query
  let query = templatesClient.from('templates').select('*').order('created_at', { ascending: false });

  if (q) {
    query = query.ilike('name', `%${q}%`);
  }
  if (category) {
    query = query.eq('category', category);
  }

  const { data: templatesData } = await query;
  const templates = (templatesData as CourtTemplate[] | null) ?? [];

  // Extract unique categories for filter
  const { data: allCategories } = await templatesClient.from('templates').select('category');
  const uniqueCategories = Array.from(
    new Set(
      (allCategories ?? [])
        .map((c) => c.category)
        .filter((c): c is string => typeof c === 'string' && c.length > 0)
    )
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground mb-2 flex items-center gap-3">
            <PenTool className="w-8 h-8 text-primary" />
            Document Studio
          </h1>
          <p className="text-muted-foreground text-lg max-w-3xl leading-relaxed">
            Generate complex legal documents instantly using AI and premium structured templates.
          </p>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-4 items-center">
        <form className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input 
            type="text" 
            name="q"
            defaultValue={q || ''}
            placeholder="Search templates..." 
            className="w-full bg-muted border border-border text-foreground rounded-lg pl-10 pr-4 py-2.5 focus:outline-none focus:border-ring focus:ring-1 focus:ring-ring transition-all text-sm"
          />
          {category && <input type="hidden" name="category" value={category} />}
        </form>
        
        <div className="flex gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0 hide-scrollbar">
          <Link 
            href="/dashboard/document-studio"
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              !category ? 'bg-primary text-primary-foreground shadow-[0_4px_12px_rgba(0,0,0,0.08)]' : 'bg-muted border border-border text-muted-foreground hover:text-foreground hover:bg-muted'
            }`}
          >
            All
          </Link>
          {uniqueCategories.map((cat: string) => (
            <Link 
              key={cat}
              href={`/dashboard/document-studio?category=${encodeURIComponent(cat)}${q ? `&q=${encodeURIComponent(q)}` : ''}`}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                category === cat ? 'bg-primary text-primary-foreground shadow-[0_4px_12px_rgba(0,0,0,0.08)]' : 'bg-muted border border-border text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              {cat}
            </Link>
          ))}
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {templates.length > 0 ? (
          templates.map((template) => (
            <Link 
              href={`/dashboard/document-studio/${template.id}`} 
              key={template.id}
              className="bg-muted border border-border hover:border-ring rounded-xl overflow-hidden group transition-all duration-300 hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] hover:-translate-y-1 flex flex-col"
            >
              <div className="h-32 bg-muted/60 dark:bg-card/80 border-b border-border p-5 relative overflow-hidden flex items-end">
                <div className="absolute -top-6 -right-6 w-24 h-24 bg-muted rounded-full blur-2xl group-hover:bg-primary/10 transition-all"></div>
                <div className="absolute top-4 left-4 bg-background/80 border border-input px-2.5 py-1 text-[10px] uppercase tracking-wider font-semibold text-muted-foreground rounded-md">
                  {template.category || 'General'}
                </div>
                <h3 className="text-xl font-semibold text-foreground tracking-tight z-10 leading-tight">
                  {template.name}
                </h3>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed mb-4">
                  {template.description || 'No description provided.'}
                </p>
                <div className="space-y-3 mt-auto">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Variables</span>
                    <span className="font-medium text-muted-foreground">{template.template_schema?.variables?.length || 0} Detected</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Last Updated</span>
                    <span>{new Date(template.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="pt-3 mt-3 border-t border-border flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-primary">
                      <FileText className="w-3.5 h-3.5" />
                      Open Generator
                    </div>
                    <div className="w-8 h-8 rounded-full bg-muted group-hover:bg-primary flex items-center justify-center transition-colors">
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary-foreground transition-colors" />
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))
        ) : (
          <div className="col-span-full py-20 text-center bg-muted border border-border rounded-xl border-dashed">
            <PenTool className="w-10 h-10 text-[#D1D5DB] mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No templates found</h3>
            <p className="text-muted-foreground text-sm">
              Try adjusting your search filters or run the Template Ingestion Engine to populate templates.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
