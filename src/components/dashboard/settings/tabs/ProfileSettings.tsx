'use client';

import { Camera } from 'lucide-react';
import { updateProfile } from '@/app/dashboard/settings/actions';
import { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import { Monitor, Moon, Sun } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ProfileSettings({ initialData }: { initialData?: any }) {
  const [isPending, setIsPending] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();
  
  const profile = initialData?.profile || {};
  const user = initialData?.user || {};

  useEffect(() => {
    setMounted(true);
  }, []);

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
        <h2 className="text-xl font-semibold text-foreground tracking-tight">Profile Settings</h2>
        <p className="text-muted-foreground text-[13px] mt-1">Manage your personal information and preferences.</p>
      </div>

      <div className="bg-muted border border-border rounded-xl overflow-hidden">
        <form onSubmit={handleSubmit} className="flex flex-col h-full">
          <div className="p-6 md:p-8 space-y-8">
            


            {/* Form Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[13px] font-medium text-muted-foreground">Full Name</label>
                <input 
                  type="text" 
                  name="fullName"
                  defaultValue={profile.full_name || ''}
                  className="w-full bg-background border border-input text-foreground text-[14px] rounded-lg px-4 py-2.5 focus:outline-none focus:border-ring focus:ring-1 focus:ring-ring transition-all"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-[13px] font-medium text-muted-foreground">Email Address</label>
                <input 
                  type="email" 
                  defaultValue={user.email || ''}
                  disabled
                  className="w-full bg-secondary border border-border text-muted-foreground text-[14px] rounded-lg px-4 py-2.5 cursor-not-allowed"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[13px] font-medium text-muted-foreground">Role</label>
                <input 
                  type="text" 
                  name="role"
                  defaultValue={profile.role || ''}
                  className="w-full bg-background border border-input text-foreground text-[14px] rounded-lg px-4 py-2.5 focus:outline-none focus:border-ring focus:ring-1 focus:ring-ring transition-all"
                />
              </div>
            </div>

          </div>
          <div className="bg-muted p-4 px-6 md:px-8 border-t border-border flex justify-end">
            <button 
              type="submit" 
              disabled={isPending}
              className="px-5 py-2.5 bg-primary hover:-translate-y-[1px] hover:shadow-md hover:ring-1 hover:ring-foreground/20 transition-all duration-300 text-primary-foreground rounded-lg text-[13px] font-medium transition-colors shadow-[0_4px_12px_rgba(0,0,0,0.08)] disabled:opacity-50"
            >
              {isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>

      {/* Appearance Section */}
      <div>
        <h2 className="text-xl font-semibold text-foreground tracking-tight">Appearance</h2>
        <p className="text-muted-foreground text-[13px] mt-1">Customize the interface theme.</p>
      </div>
      
      <div className="bg-muted border border-border rounded-xl overflow-hidden p-6 md:p-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <div>
            <h3 className="text-[15px] font-medium text-foreground">Theme Preference</h3>
            <p className="text-muted-foreground text-[13px] mt-1">Choose between light and dark mode, or sync with your system.</p>
          </div>
          
          <div className="flex bg-background border border-border rounded-lg p-1 relative">
            {[
              { id: 'light', label: 'Light', icon: Sun },
              { id: 'dark', label: 'Dark', icon: Moon },
              { id: 'system', label: 'System', icon: Monitor }
            ].map((t) => {
              const isActive = mounted && theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    if (document.startViewTransition) {
                      document.startViewTransition(() => setTheme(t.id));
                    } else {
                      setTheme(t.id);
                    }
                  }}
                  className={`relative flex items-center gap-2 px-3 py-1.5 rounded-md text-[13px] font-medium z-10 transition-colors ${
                    isActive ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="active-theme-pill"
                      className="absolute inset-0 bg-primary rounded-md shadow-sm -z-10"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <t.icon className="w-4 h-4 relative z-10" />
                  <span className="relative z-10">{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
