import Link from 'next/link';
import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import { Users, Search, Filter, Briefcase, Mail, Phone, ChevronRight } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';

export const metadata = {
  title: 'Clients | Specter Legal OS',
};

export default async function ClientsPage() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  // Fetch all matters to derive clients
  const { data: matters } = await supabase
    .from('matters')
    .select('*')
    .order('created_at', { ascending: false });

  // Group matters by client
  const clientsMap = new Map();
  
  if (matters) {
    matters.forEach(matter => {
      const clientName = matter.client_name || 'Unassigned';
      if (!clientsMap.has(clientName)) {
        clientsMap.set(clientName, {
          name: clientName,
          matters: [],
          recentActivity: matter.created_at,
          initials: clientName === 'Unassigned' ? '??' : clientName.substring(0, 2).toUpperCase()
        });
      }
      clientsMap.get(clientName).matters.push(matter);
      
      // Update recent activity if this matter is newer
      if (new Date(matter.created_at) > new Date(clientsMap.get(clientName).recentActivity)) {
        clientsMap.get(clientName).recentActivity = matter.created_at;
      }
    });
  }

  const clients = Array.from(clientsMap.values()).sort((a, b) => 
    new Date(b.recentActivity).getTime() - new Date(a.recentActivity).getTime()
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-white flex items-center gap-3">
            <Users className="w-8 h-8 text-[#F97316]" />
            Client Roster
          </h1>
          <p className="text-[#A1A1AA] mt-1">View your book of business and associated matters.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 bg-[#1F1F1F] hover:bg-[#27272A] border border-[#333333] text-white rounded-lg font-medium transition-colors">
          Add New Client
        </button>
      </div>

      <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl overflow-hidden shadow-2xl">
        {/* Toolbar */}
        <div className="p-4 border-b border-[#1F1F1F] bg-[#050505] flex flex-col sm:flex-row gap-4 justify-between">
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" />
            <input 
              type="text" 
              placeholder="Search clients..." 
              className="w-full bg-[#18181B] border border-[#27272A] text-white text-sm rounded-lg pl-9 pr-4 py-2.5 focus:outline-none focus:border-[#F97316]/50 focus:ring-1 focus:ring-[#F97316]/50 transition-all placeholder-[#71717A]"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-[#18181B] hover:bg-[#27272A] border border-[#27272A] text-white rounded-lg font-medium transition-colors text-sm">
            <Filter className="w-4 h-4" />
            Sort
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#1F1F1F] bg-[#050505]/50">
                <th className="p-4 text-xs font-semibold text-[#A1A1AA] uppercase tracking-wider">Client Name</th>
                <th className="p-4 text-xs font-semibold text-[#A1A1AA] uppercase tracking-wider">Active Matters</th>
                <th className="p-4 text-xs font-semibold text-[#A1A1AA] uppercase tracking-wider">Contact Info</th>
                <th className="p-4 text-xs font-semibold text-[#A1A1AA] uppercase tracking-wider">Recent Activity</th>
                <th className="p-4 text-xs font-semibold text-[#A1A1AA] uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F]">
              {clients && clients.length > 0 ? (
                clients.map((client, index) => (
                  <tr key={index} className="hover:bg-[#FFFFFF]/5 transition-colors group">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#1F1F1F] border border-[#333333] flex items-center justify-center shrink-0 font-bold text-white text-sm">
                          {client.initials}
                        </div>
                        <div>
                          <span className="font-semibold text-white block">
                            {client.name}
                          </span>
                          <span className="text-xs text-[#A1A1AA]">Client ID: CL-{1000 + index}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-[#A1A1AA]" />
                        <span className="text-sm font-medium text-[#E4E4E7]">{client.matters.length} Matters</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
                          <Mail className="w-3 h-3" />
                          contact@{client.name.toLowerCase().replace(/\s+/g, '')}.com
                        </div>
                        <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
                          <Phone className="w-3 h-3" />
                          +1 (555) 000-0000
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="text-sm text-[#E4E4E7]">
                        {format(new Date(client.recentActivity), 'MMM d, yyyy')}
                      </div>
                      <div className="text-xs text-[#71717A] mt-0.5">
                        {formatDistanceToNow(new Date(client.recentActivity))} ago
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <button 
                        className="inline-flex items-center justify-center w-8 h-8 rounded-full hover:bg-[#F97316]/10 text-[#A1A1AA] hover:text-[#F97316] transition-colors"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-[#A1A1AA]">
                    No clients found.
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
