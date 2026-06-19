"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { createClient } from '@/utils/supabase/client';

export default function Home() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const supabase = createClient();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (email === 'ravithejareddy1289@gmail.com' && password === 'test@123') {
      router.push('/onboarding');
    } else {
      setError('Invalid credentials for demo account.');
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setIsGoogleLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
      // Note: we don't set loading to false here because the browser will redirect
    } catch (err: any) {
      console.error('Google OAuth error:', err);
      setError(err.message || 'Failed to authenticate with Google.');
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center h-[100dvh] w-screen overflow-hidden bg-[#000000] text-[#FFFFFF] font-sans selection:bg-white/20 selection:text-white">
      
      {/* Auth Container */}
      <div className="w-full max-w-md px-8 md:px-0 relative z-10">
        <div className="w-full mx-auto">
          
          <div className="flex items-center gap-3 mb-10">
            <div className="w-8 h-8 bg-white rounded-md flex items-center justify-center shadow-md">
              <div className="w-2.5 h-2.5 bg-black rounded-sm" />
            </div>
            <span className="text-xl font-medium tracking-tight">Specter</span>
          </div>

          <h1 className="text-3xl font-semibold text-[#FFFFFF] tracking-tight mb-8">
            The AI-Powered Legal Operating System
          </h1>

          <form onSubmit={handleLogin} className="space-y-4 mb-6">
            <div>
              <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5" htmlFor="email">Email</label>
              <input 
                id="email" 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full h-11 bg-[#0A0A0A] border border-[#1F1F1F] rounded-md px-3 text-sm text-[#FFFFFF] placeholder:text-[#52525B] focus:outline-none focus:ring-1 focus:ring-white/20 focus:border-white/20 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5" htmlFor="password">Password</label>
              <input 
                id="password" 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-11 bg-[#0A0A0A] border border-[#1F1F1F] rounded-md px-3 text-sm text-[#FFFFFF] placeholder:text-[#52525B] focus:outline-none focus:ring-1 focus:ring-white/20 focus:border-white/20 transition-all"
              />
            </div>
            
            {error && (
              <p className="text-red-500 text-xs font-medium">{error}</p>
            )}

            <Button type="submit" className="w-full h-11 bg-[#FFFFFF] text-[#000000] hover:bg-[#E4E4E7] font-medium text-sm rounded-md transition-all duration-200 ease-out hover:scale-[1.02] active:scale-[0.98] shadow-sm">
              Sign In with Email
            </Button>
          </form>

          <div className="flex items-center gap-3 mb-6">
            <div className="h-[1px] flex-1 bg-[#1F1F1F]"></div>
            <span className="text-xs text-[#A1A1AA] uppercase tracking-wider font-medium">Or</span>
            <div className="h-[1px] flex-1 bg-[#1F1F1F]"></div>
          </div>

          <Button 
            onClick={handleGoogleLogin}
            disabled={isGoogleLoading}
            variant="outline" 
            className="w-full h-11 bg-transparent border border-[#1F1F1F] text-[#FFFFFF] hover:bg-[#0A0A0A] hover:text-white font-medium text-sm rounded-md flex items-center justify-center gap-3 transition-all duration-200 ease-out hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
          >
            {isGoogleLoading ? (
              <div className="w-4 h-4 rounded-full border-2 border-white/20 border-t-white animate-spin" />
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
            )}
            {isGoogleLoading ? 'Connecting to Google...' : 'Continue with Google'}
          </Button>

          <p className="text-xs text-[#A1A1AA] mt-6 leading-relaxed">
            By continuing, you agree to the <a href="#" className="text-[#FFFFFF] hover:underline transition-colors">Terms</a> and <a href="#" className="text-[#FFFFFF] hover:underline transition-colors">Privacy Policy</a>.
          </p>

        </div>
      </div>
    </div>
  );
}
