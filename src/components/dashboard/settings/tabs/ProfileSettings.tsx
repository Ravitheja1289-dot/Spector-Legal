'use client';

import { Camera } from 'lucide-react';
import { updateProfile } from '@/app/dashboard/settings/actions';
import { useState } from 'react';

export default function ProfileSettings({ initialData }: { initialData?: any }) {
  const [isPending, setIsPending] = useState(false);
  const profile = initialData?.profile || {};
  const user = initialData?.user || {};

  const initials = profile.full_name
    ? profile.full_name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase()
    : user.email?.substring(0, 2).toUpperCase();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsPending(true);
    const formData = new FormData(e.currentTarget);
    try {
      await updateProfile(formData);
    } catch (error) {
      console.error(error);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-xl font-semibold text-white tracking-tight">Profile Settings</h2>
        <p className="text-[#A1A1AA] text-[13px] mt-1">Manage your personal information and preferences.</p>
      </div>

      <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl overflow-hidden">
        <form onSubmit={handleSubmit} className="flex flex-col h-full">
          <div className="p-6 md:p-8 space-y-8">
            
            {/* Avatar Section */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 pb-8 border-b border-[#1F1F1F]">
              <div className="relative group cursor-pointer">
                <div className="w-24 h-24 rounded-full bg-[#1F1F1F] border border-[#333333] flex items-center justify-center text-3xl font-semibold text-white overflow-hidden">
                  {profile.avatar_url ? (
                    <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    initials
                  )}
                </div>
                <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera className="w-6 h-6 text-white" />
                </div>
              </div>
              <div>
                <h3 className="text-[15px] font-medium text-white">Profile Picture</h3>
                <p className="text-[#A1A1AA] text-[13px] mt-1 mb-3">JPG, GIF or PNG. 1MB max.</p>
                <div className="flex gap-3">
                  <button type="button" className="px-4 py-2 bg-[#1F1F1F] hover:bg-[#27272A] border border-[#333333] text-white rounded-lg text-[13px] font-medium transition-colors">
                    Upload New
                  </button>
                  <button type="button" className="px-4 py-2 text-red-500 hover:bg-red-500/10 rounded-lg text-[13px] font-medium transition-colors">
                    Remove
                  </button>
                </div>
              </div>
            </div>

            {/* Form Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[13px] font-medium text-[#E4E4E7]">Full Name</label>
                <input 
                  type="text" 
                  name="fullName"
                  defaultValue={profile.full_name || ''}
                  className="w-full bg-[#18181B] border border-[#27272A] text-white text-[14px] rounded-lg px-4 py-2.5 focus:outline-none focus:border-[#F97316]/50 focus:ring-1 focus:ring-[#F97316]/50 transition-all"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-[13px] font-medium text-[#E4E4E7]">Email Address</label>
                <input 
                  type="email" 
                  defaultValue={user.email || ''}
                  disabled
                  className="w-full bg-[#18181B]/50 border border-[#27272A]/50 text-[#A1A1AA] text-[14px] rounded-lg px-4 py-2.5 cursor-not-allowed"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[13px] font-medium text-[#E4E4E7]">Role</label>
                <input 
                  type="text" 
                  name="role"
                  defaultValue={profile.role || ''}
                  className="w-full bg-[#18181B] border border-[#27272A] text-white text-[14px] rounded-lg px-4 py-2.5 focus:outline-none focus:border-[#F97316]/50 focus:ring-1 focus:ring-[#F97316]/50 transition-all"
                />
              </div>
            </div>

          </div>
          <div className="bg-[#050505] p-4 px-6 md:px-8 border-t border-[#1F1F1F] flex justify-end">
            <button 
              type="submit" 
              disabled={isPending}
              className="px-5 py-2.5 bg-[#F97316] hover:bg-[#EA580C] text-white rounded-lg text-[13px] font-medium transition-colors shadow-[0_0_15px_rgba(249,115,22,0.2)] disabled:opacity-50"
            >
              {isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
