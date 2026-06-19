"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';
import { Button } from '@/components/ui/button';

export function UserProfile() {
  const router = useRouter();
  const supabase = createClient();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUser(user);
      }
    };
    fetchUser();
  }, [supabase]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  if (!user) return null;

  return (
    <div className="absolute top-6 right-6 z-50 flex items-center gap-4 bg-[#0A0A0A] border border-[#1F1F1F] rounded-full p-2 pr-4 shadow-lg">
      <div className="flex items-center gap-3">
        {user.user_metadata?.avatar_url ? (
          <img 
            src={user.user_metadata.avatar_url} 
            alt="Avatar" 
            className="w-8 h-8 rounded-full bg-[#111111]"
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-[#1F1F1F] flex items-center justify-center text-xs font-medium text-white">
            {user.email?.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="flex flex-col">
          <span className="text-xs font-semibold text-white leading-none">
            {user.user_metadata?.full_name || 'User'}
          </span>
          <span className="text-[10px] text-[#A1A1AA] leading-none mt-1">
            {user.email}
          </span>
        </div>
      </div>
      <div className="w-[1px] h-6 bg-[#1F1F1F] mx-1"></div>
      <Button 
        onClick={handleLogout}
        variant="ghost" 
        size="sm"
        className="h-7 text-xs font-medium text-[#A1A1AA] hover:text-white hover:bg-[#1F1F1F] px-3 rounded-full"
      >
        Logout
      </Button>
    </div>
  );
}
