"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { createClient } from '@/utils/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const supabase = createClient();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    // Simulate slight delay for premium feel
    setTimeout(() => {
      if (email === 'ravithejareddy1289@gmail.com' && password === 'test@123') {
        router.push('/onboarding');
      } else {
        setError('Invalid credentials for demo account.');
        setIsLoading(false);
      }
    }, 800);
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
    } catch (err: any) {
      console.error('Google OAuth error:', err);
      setError(err.message || 'Failed to authenticate with Google.');
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-[100dvh] w-screen overflow-hidden bg-background text-foreground font-sans selection:bg-black/10 selection:text-foreground">
      
      {/* Left Panel - Brand / Visual */}
      <div className="hidden md:flex relative flex-col w-1/2 h-full bg-secondary p-12 lg:p-16 overflow-hidden">
        
        {/* Abstract Background Elements */}
        <div className="absolute inset-0 z-0">
          {/* Subtle full-cover grid that fades softly at the very edges */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000008_1px,transparent_1px),linear-gradient(to_bottom,#00000008_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_100%_100%_at_50%_50%,#000_30%,transparent_100%)]"></div>
          
          <motion.div 
            animate={{ 
              scale: [1, 1.1, 1],
              opacity: [0.4, 0.6, 0.4],
              rotate: [0, 90, 0]
            }}
            transition={{ 
              duration: 12, 
              repeat: Infinity,
              ease: "easeInOut" 
            }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-white via-[#E5E7EB] to-[#F3F4F6] rounded-full blur-[130px] opacity-50 pointer-events-none"
          />
        </div>

        {/* Top Logo */}
        <div className="relative z-10 flex-none">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex items-center gap-3"
          >
            <div className="w-8 h-8 bg-black rounded-md flex items-center justify-center shadow-md">
              <div className="w-2.5 h-2.5 bg-background rounded-sm" />
            </div>
            <span className="text-xl font-medium tracking-tight text-foreground">Specter</span>
          </motion.div>
        </div>

        {/* Centered Content */}
        <div className="relative z-10 flex-1 flex flex-col justify-center max-w-xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-background border border-border text-xs font-medium text-[#52525B] mb-8 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-[#52525B]" />
              <span className="text-foreground">Enterprise Grade Platform</span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-semibold text-foreground tracking-tight leading-[1.15] mb-6">
              The AI-Powered Legal <br/><span className="text-[#86868B]">Operating System</span>
            </h1>
            <p className="text-[#52525B] text-lg leading-relaxed max-w-md">
              Manage matters, organize documents, and extract critical insights from thousands of pages in seconds.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Right Panel - Auth Form */}
      <div className="relative flex items-center justify-center w-full md:w-1/2 h-full bg-background border-l border-border z-10">
        
        {/* Mobile Header (Hidden on Desktop) */}
        <div className="absolute top-8 left-8 md:hidden flex items-center gap-3">
          <div className="w-8 h-8 bg-black rounded-md flex items-center justify-center shadow-md">
            <div className="w-2.5 h-2.5 bg-background rounded-sm" />
          </div>
          <span className="text-xl font-medium tracking-tight text-foreground">Specter</span>
        </div>

        <div className="w-full max-w-[400px] px-8 md:px-0">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
          >
            <div className="mb-8">
              <h2 className="text-2xl font-semibold text-foreground tracking-tight mb-2">Welcome back</h2>
              <p className="text-[#52525B] text-sm">Enter your credentials to access your workspace.</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5 mb-6">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#52525B]" htmlFor="email">Email address</label>
                <div className="relative">
                  <input 
                    id="email" 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full h-11 bg-muted border border-border rounded-lg px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-[#A1A1AA] focus:bg-background shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-all duration-300"
                    disabled={isLoading}
                  />
                </div>
              </div>
              
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-medium text-[#52525B]" htmlFor="password">Password</label>
                  <a href="#" className="text-xs text-[#52525B] hover:text-foreground transition-colors">Forgot password?</a>
                </div>
                <div className="relative">
                  <input 
                    id="password" 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 bg-muted border border-border rounded-lg px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-[#A1A1AA] focus:bg-background shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-all duration-300"
                    disabled={isLoading}
                  />
                </div>
              </div>
              
              <AnimatePresence>
                {error && (
                  <motion.p 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="text-red-500 text-xs font-medium"
                  >
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>

              <Button 
                type="submit" 
                disabled={isLoading}
                className="group relative w-full h-11 bg-primary text-primary-foreground hover:-translate-y-[1px] hover:shadow-md hover:ring-1 hover:ring-foreground/20 transition-all duration-300 font-medium text-sm rounded-lg transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] hover:scale-[1.01] active:scale-[0.99] shadow-[0_4px_12px_rgba(0,0,0,0.1)] disabled:opacity-70 disabled:hover:scale-100 overflow-hidden"
              >
                {isLoading ? (
                  <div className="w-4 h-4 rounded-full border-2 border-white/20 border-t-white animate-spin" />
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    Sign In
                    <ArrowRight className="w-4 h-4 opacity-0 -ml-2 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]" />
                  </span>
                )}
              </Button>
            </form>

            <div className="flex items-center gap-3 mb-6">
              <div className="h-[1px] flex-1 bg-muted"></div>
              <span className="text-[11px] text-[#A1A1AA] uppercase tracking-wider font-medium">Or continue with</span>
              <div className="h-[1px] flex-1 bg-muted"></div>
            </div>

            <Button 
              onClick={handleGoogleLogin}
              disabled={isGoogleLoading || isLoading}
              variant="outline" 
              className="w-full h-11 bg-background border border-border text-foreground hover:bg-muted hover:border-input font-medium text-sm rounded-lg flex items-center justify-center gap-3 transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] hover:scale-[1.01] active:scale-[0.99] shadow-sm disabled:opacity-50 disabled:pointer-events-none"
            >
              {isGoogleLoading ? (
                <div className="w-4 h-4 rounded-full border-2 border-black/20 border-t-black animate-spin" />
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
              )}
              Google
            </Button>

            <p className="text-xs text-[#71717A] mt-8 text-center leading-relaxed">
              By securely signing in, you agree to Specter's <br/>
              <Link href="/terms" className="text-[#52525B] hover:text-foreground transition-colors underline decoration-black/20 underline-offset-4">Terms of Service</Link> and <Link href="/privacy" className="text-[#52525B] hover:text-foreground transition-colors underline decoration-black/20 underline-offset-4">Privacy Policy</Link>.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
