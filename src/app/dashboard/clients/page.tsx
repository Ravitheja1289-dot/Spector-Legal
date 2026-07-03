import Link from 'next/link';
import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import { Users, Search, Filter, Briefcase, Mail, Phone, ChevronRight } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import NewClientButton from '@/components/dashboard/NewClientButton';
import { isLimitReached } from '@/utils/limits';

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

  const { data: { user } } = await supabase.auth.getUser();
  let tier = 'free';
  let actualClientsCount = clients.length;

  if (user) {
    const { data: orgMember } = await supabase
      .from('organization_members')
      .select('organization_id')
      .eq('user_id', user.id)
      .single();
    
    const orgId = orgMember?.organization_id;
    
    if (orgId) {
      const { data: subData } = await supabase
        .from('subscriptions')
        .select('tier')
        .eq('organization_id', orgId)
        .single();
      if (subData) tier = subData.tier;
    }
  }

  const canCreateClient = !isLimitReached(tier, 'clients', actualClientsCount);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground flex items-center gap-3">
            <Users className="w-8 h-8 text-primary" />
            Clients
          </h1>
          <p className="text-muted-foreground mt-1">View your book of business and associated cases.</p>
        </div>
        <NewClientButton canCreate={canCreateClient} />
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300">
        {/* Toolbar */}
        <div className="p-4 border-b border-border bg-background flex flex-col sm:flex-row gap-4 justify-between">
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search clients..." 
              className="w-full bg-muted border border-input text-foreground text-sm rounded-lg pl-9 pr-4 py-2.5 focus:outline-none focus:border-ring focus:ring-1 focus:ring-ring transition-all placeholder-[#9CA3AF]"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-muted hover:bg-muted border border-input text-foreground rounded-lg font-medium transition-colors text-sm">
            <Filter className="w-4 h-4" />
            Sort
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-background/50">
                <th className="p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Client Name</th>
                <th className="p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Active Cases</th>
                <th className="p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Contact Info</th>
                <th className="p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Recent Activity</th>
                <th className="p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {clients && clients.length > 0 ? (
                clients.map((client, index) => (
                  <tr key={index} className="hover:bg-muted/50 transition-colors group">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-muted border border-input flex items-center justify-center shrink-0 font-bold text-foreground text-sm">
                          {client.initials}
                        </div>
                        <div>
                          <span className="font-semibold text-foreground block">
                            {client.name}
                          </span>
                          <span className="text-xs text-muted-foreground">Client ID: CL-{1000 + index}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm font-medium text-muted-foreground">{client.matters.length} Cases</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Mail className="w-3 h-3" />
                          contact@{client.name.toLowerCase().replace(/\s+/g, '')}.com
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Phone className="w-3 h-3" />
                          +1 (555) 000-0000
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="text-sm text-muted-foreground">
                        {format(new Date(client.recentActivity), 'MMM d, yyyy')}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {formatDistanceToNow(new Date(client.recentActivity))} ago
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <button 
                        className="inline-flex items-center justify-center w-8 h-8 rounded-full hover:bg-muted text-muted-foreground hover:text-primary transition-colors"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-muted-foreground">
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
