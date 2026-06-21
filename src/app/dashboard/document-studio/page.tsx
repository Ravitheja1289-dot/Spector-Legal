import Link from 'next/link';
import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import { PenTool, Search, Filter, FileText, ChevronRight } from 'lucide-react';

export default async function DocumentStudioPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q, category } = await searchParams;
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  // Build the query
  let query = supabase.from('templates').select('*').order('created_at', { ascending: false });

  if (q) {
    query = query.ilike('name', `%${q}%`);
  }
  if (category) {
    query = query.eq('category', category);
  }

  const { data: templates, error } = await query;

  // Extract unique categories for filter
  const { data: allCategories } = await supabase.from('templates').select('category');
  const uniqueCategories = Array.from(new Set(allCategories?.map(c => c.category).filter(Boolean)));

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-white mb-2 flex items-center gap-3">
            <PenTool className="w-8 h-8 text-[#F97316]" />
            Document Studio
          </h1>
          <p className="text-[#A1A1AA] text-lg max-w-3xl leading-relaxed">
            Generate complex legal documents instantly using AI and premium structured templates.
          </p>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-4 items-center">
        <form className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]" />
          <input 
            type="text" 
            name="q"
            defaultValue={q || ''}
            placeholder="Search templates..." 
            className="w-full bg-[#0A0A0A] border border-[#1F1F1F] text-white rounded-lg pl-10 pr-4 py-2.5 focus:outline-none focus:border-[#F97316]/50 focus:ring-1 focus:ring-[#F97316]/50 transition-all text-sm"
          />
          {category && <input type="hidden" name="category" value={category} />}
        </form>
        
        <div className="flex gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0 hide-scrollbar">
          <Link 
            href="/dashboard/document-studio"
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              !category ? 'bg-[#F97316] text-white shadow-[0_0_15px_rgba(249,115,22,0.2)]' : 'bg-[#0A0A0A] border border-[#1F1F1F] text-[#A1A1AA] hover:text-white hover:bg-[#1F1F1F]'
            }`}
          >
            All
          </Link>
          {uniqueCategories.map((cat: any) => (
            <Link 
              key={cat}
              href={`/dashboard/document-studio?category=${encodeURIComponent(cat)}${q ? `&q=${encodeURIComponent(q)}` : ''}`}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                category === cat ? 'bg-[#F97316] text-white shadow-[0_0_15px_rgba(249,115,22,0.2)]' : 'bg-[#0A0A0A] border border-[#1F1F1F] text-[#A1A1AA] hover:text-white hover:bg-[#1F1F1F]'
              }`}
            >
              {cat}
            </Link>
          ))}
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {templates && templates.length > 0 ? (
          templates.map((template) => (
            <Link 
              href={`/dashboard/document-studio/${template.id}`} 
              key={template.id}
              className="bg-[#0A0A0A] border border-[#1F1F1F] hover:border-[#F97316]/50 rounded-xl overflow-hidden group transition-all duration-300 hover:shadow-[0_0_30px_rgba(249,115,22,0.1)] hover:-translate-y-1 flex flex-col"
            >
              <div className="h-32 bg-gradient-to-br from-[#18181B] to-[#0A0A0A] border-b border-[#1F1F1F] p-5 relative overflow-hidden flex items-end">
                <div className="absolute -top-6 -right-6 w-24 h-24 bg-[#F97316]/10 rounded-full blur-2xl group-hover:bg-[#F97316]/20 transition-all"></div>
                <div className="absolute top-4 left-4 bg-[#1F1F1F] border border-[#333333] px-2.5 py-1 text-[10px] uppercase tracking-wider font-semibold text-[#A1A1AA] rounded-md">
                  {template.category || 'General'}
                </div>
                <h3 className="text-xl font-semibold text-white tracking-tight z-10 leading-tight">
                  {template.name}
                </h3>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <p className="text-sm text-[#A1A1AA] line-clamp-3 leading-relaxed mb-4">
                  {template.description || 'No description provided.'}
                </p>
                <div className="space-y-3 mt-auto">
                  <div className="flex items-center justify-between text-xs text-[#71717A]">
                    <span>Variables</span>
                    <span className="font-medium text-[#E4E4E7]">{template.template_schema?.variables?.length || 0} Detected</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#71717A]">
                    <span>Last Updated</span>
                    <span>{new Date(template.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="pt-3 mt-3 border-t border-[#1F1F1F] flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-[#F97316]">
                      <FileText className="w-3.5 h-3.5" />
                      Open Generator
                    </div>
                    <div className="w-8 h-8 rounded-full bg-[#18181B] group-hover:bg-[#F97316] flex items-center justify-center transition-colors">
                      <ChevronRight className="w-4 h-4 text-[#A1A1AA] group-hover:text-white transition-colors" />
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))
        ) : (
          <div className="col-span-full py-20 text-center bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl border-dashed">
            <PenTool className="w-10 h-10 text-[#333333] mx-auto mb-4" />
            <h3 className="text-lg font-medium text-white mb-2">No templates found</h3>
            <p className="text-[#A1A1AA] text-sm">
              Try adjusting your search filters or run the Template Ingestion Engine to populate templates.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
