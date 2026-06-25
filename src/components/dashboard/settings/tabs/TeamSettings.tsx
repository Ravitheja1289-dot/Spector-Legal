'use client';

import { Users, Mail, UserPlus, Shield, MoreHorizontal } from 'lucide-react';

export default function TeamSettings({ initialData }: { initialData?: any }) {
  const members = initialData?.teamMembers || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white tracking-tight">Team Management</h2>
          <p className="text-[#A1A1AA] text-[13px] mt-1">Manage workspace members and their roles.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-[#F97316] hover:bg-[#EA580C] text-white rounded-lg text-[13px] font-medium transition-colors shadow-[0_0_15px_rgba(249,115,22,0.2)]">
          <UserPlus className="w-4 h-4" />
          Invite Member
        </button>
      </div>

      <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#1F1F1F] bg-[#050505]">
                <th className="p-4 px-6 text-[11px] font-semibold text-[#A1A1AA] uppercase tracking-wider">Member</th>
                <th className="p-4 px-6 text-[11px] font-semibold text-[#A1A1AA] uppercase tracking-wider">Role</th>
                <th className="p-4 px-6 text-[11px] font-semibold text-[#A1A1AA] uppercase tracking-wider">Security</th>
                <th className="p-4 px-6 text-[11px] font-semibold text-[#A1A1AA] uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F]">
              {members.length > 0 ? (
                members.map((member: any) => {
                  const profile = member.user_profiles || {};
                  const fullName = profile.full_name || 'Unknown User';
                  const initials = fullName.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase();
                  
                  return (
                    <tr key={member.id} className="hover:bg-[#FFFFFF]/5 transition-colors group">
                      <td className="p-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#1F1F1F] border border-[#333333] flex items-center justify-center text-[11px] font-medium text-white">
                            {initials}
                          </div>
                          <div>
                            <p className="text-[13px] font-medium text-white">{fullName}</p>
                            <p className="text-[11px] text-[#A1A1AA] flex items-center gap-1 mt-0.5">
                              <Mail className="w-3 h-3" />
                              User
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 px-6">
                        <span className="inline-flex items-center px-2 py-1 rounded-md text-[11px] font-medium bg-[#1F1F1F] border border-[#333333] text-[#E4E4E7] capitalize">
                          {member.role || 'Member'}
                        </span>
                      </td>
                      <td className="p-4 px-6">
                        <div className="flex items-center gap-1.5 text-[11px] text-[#A1A1AA]">
                          <Shield className="w-3.5 h-3.5" />
                          Standard Security
                        </div>
                      </td>
                      <td className="p-4 px-6 text-right">
                        <button className="p-1.5 text-[#A1A1AA] hover:text-white hover:bg-[#1F1F1F] rounded-md transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100">
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-[#A1A1AA] text-[13px]">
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
