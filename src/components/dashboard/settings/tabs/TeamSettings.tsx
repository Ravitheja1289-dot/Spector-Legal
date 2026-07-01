'use client';

import { Users, Mail, UserPlus, Shield, MoreHorizontal } from 'lucide-react';

export default function TeamSettings({ initialData }: { initialData?: any }) {
  const members = initialData?.teamMembers || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-semibold text-foreground tracking-tight">Team Management</h2>
          <p className="text-muted-foreground text-[13px] mt-1">Manage workspace members and their roles.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-primary hover:-translate-y-[1px] hover:shadow-md hover:ring-1 hover:ring-foreground/20 transition-all duration-300 text-primary-foreground rounded-lg text-[13px] font-medium transition-colors shadow-[0_4px_12px_rgba(0,0,0,0.08)]">
          <UserPlus className="w-4 h-4" />
          Invite Member
        </button>
      </div>

      <div className="bg-muted border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-background">
                <th className="p-4 px-6 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Member</th>
                <th className="p-4 px-6 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Role</th>
                <th className="p-4 px-6 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Security</th>
                <th className="p-4 px-6 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {members.length > 0 ? (
                members.map((member: any) => {
                  const profile = member.user_profiles || {};
                  const fullName = profile.full_name || 'Unknown User';
                  const initials = fullName.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase();
                  
                  return (
                    <tr key={member.id} className="hover:bg-muted/50 transition-colors group">
                      <td className="p-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-muted border border-input flex items-center justify-center text-[11px] font-medium text-foreground">
                            {initials}
                          </div>
                          <div>
                            <p className="text-[13px] font-medium text-foreground">{fullName}</p>
                            <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                              <Mail className="w-3 h-3" />
                              User
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 px-6">
                        <span className="inline-flex items-center px-2 py-1 rounded-md text-[11px] font-medium bg-muted border border-input text-muted-foreground capitalize">
                          {member.role || 'Member'}
                        </span>
                      </td>
                      <td className="p-4 px-6">
                        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                          <Shield className="w-3.5 h-3.5" />
                          Standard Security
                        </div>
                      </td>
                      <td className="p-4 px-6 text-right">
                        <button className="p-1.5 text-muted-foreground hover:text-primary hover:bg-muted rounded-md transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100">
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-muted-foreground text-[13px]">
                    No team members found.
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
