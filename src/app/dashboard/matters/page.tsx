import Link from 'next/link';
import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import { Briefcase, Search, Filter, Plus, Users, Clock, FileText, ChevronRight } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';

export const metadata = {
  title: 'Matters | Specter Legal OS',
};

export default async function MattersPage() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data: matters } = await supabase
    .from('matters')
    .select('*, documents(count)')
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-white flex items-center gap-3">
            <Briefcase className="w-8 h-8 text-[#F97316]" />
            Active Matters
          </h1>
          <p className="text-[#A1A1AA] mt-1">Manage and track your open cases and legal projects.</p>
        </div>
        <Link 
          href="/onboarding" 
          className="flex items-center gap-2 px-4 py-2.5 bg-[#F97316] hover:bg-[#EA580C] text-white rounded-lg font-medium transition-colors shadow-[0_0_15px_rgba(249,115,22,0.2)]"
        >
          <Plus className="w-4 h-4" />
          New Matter
        </Link>
      </div>

      <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl overflow-hidden shadow-2xl">
        {/* Toolbar */}
        <div className="p-4 border-b border-[#1F1F1F] bg-[#050505] flex flex-col sm:flex-row gap-4 justify-between">
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" />
            <input 
              type="text" 
              placeholder="Search matters by title or client..." 
              className="w-full bg-[#18181B] border border-[#27272A] text-white text-sm rounded-lg pl-9 pr-4 py-2.5 focus:outline-none focus:border-[#F97316]/50 focus:ring-1 focus:ring-[#F97316]/50 transition-all placeholder-[#71717A]"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-[#18181B] hover:bg-[#27272A] border border-[#27272A] text-white rounded-lg font-medium transition-colors text-sm">
            <Filter className="w-4 h-4" />
            Filters
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#1F1F1F] bg-[#050505]/50">
                <th className="p-4 text-xs font-semibold text-[#A1A1AA] uppercase tracking-wider">Matter Title</th>
                <th className="p-4 text-xs font-semibold text-[#A1A1AA] uppercase tracking-wider">Client</th>
                <th className="p-4 text-xs font-semibold text-[#A1A1AA] uppercase tracking-wider">Type</th>
                <th className="p-4 text-xs font-semibold text-[#A1A1AA] uppercase tracking-wider">Documents</th>
                <th className="p-4 text-xs font-semibold text-[#A1A1AA] uppercase tracking-wider">Opened</th>
                <th className="p-4 text-xs font-semibold text-[#A1A1AA] uppercase tracking-wider text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F]">
              {matters && matters.length > 0 ? (
                matters.map((matter) => (
                  <tr key={matter.id} className="hover:bg-[#FFFFFF]/5 transition-colors group">
                    <td className="p-4">
                      <Link href={`/dashboard/matters/${matter.id}`} className="font-semibold text-white hover:text-[#F97316] transition-colors block">
                        {matter.title}
                      </Link>
                      <div className="text-xs text-[#71717A] mt-1 line-clamp-1">{matter.description || 'No description provided'}</div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-sm text-[#E4E4E7]">
                        <Users className="w-4 h-4 text-[#A1A1AA]" />
                        {matter.client_name || 'N/A'}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-[#1F1F1F] text-[#E4E4E7] border border-[#333333]">
                        {matter.matter_type || 'General'}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-sm text-[#A1A1AA]">
                        <FileText className="w-4 h-4" />
                        {matter.documents?.[0]?.count || 0} Files
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="text-sm text-[#E4E4E7]">
                        {format(new Date(matter.created_at), 'MMM d, yyyy')}
                      </div>
                      <div className="text-xs text-[#71717A] flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3" />
                        {formatDistanceToNow(new Date(matter.created_at))} ago
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <Link 
                        href={`/dashboard/matters/${matter.id}`}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-full hover:bg-[#F97316]/10 text-[#A1A1AA] hover:text-[#F97316] transition-colors"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-[#A1A1AA]">
                    No matters found. Create one to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
