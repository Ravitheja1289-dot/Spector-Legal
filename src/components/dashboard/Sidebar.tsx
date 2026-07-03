'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';
import { 
  LayoutDashboard, 
  Briefcase, 
  FileText, 
  Settings,
  LogOut,
  ChevronsUpDown,
  PenTool,
  Search,
  Menu,
  X,
  CalendarDays
} from 'lucide-react';

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Cases', href: '/dashboard/matters', icon: Briefcase },
  { name: 'Documents', href: '/dashboard/documents', icon: FileText },
  { name: 'Studio', href: '/dashboard/document-studio', icon: PenTool },
  { name: 'Calendar', href: '/dashboard/calendar', icon: CalendarDays },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
];

export default function Sidebar({ userName = 'User', initials = 'U', tier = 'Free' }: { userName?: string, initials?: string, tier?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  // Hide sidebar on specific case view
  if (pathname.startsWith('/dashboard/matters/') && pathname !== '/dashboard/matters') {
    return null;
  }

  if (!mounted) return null;

  const filteredItems = navItems.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      {/* Mobile Hamburger Button */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-background border-b border-border z-40 flex items-center px-4">
        <button onClick={() => setIsMobileOpen(true)} className="text-muted-foreground hover:text-foreground p-2 -ml-2">
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center ml-2">
          <Image 
            src="/logo-specter.png" 
            alt="Specter Logo" 
            width={200} 
            height={200} 
            className="w-32 h-auto object-contain -my-10 -ml-2"
            priority
          />
        </div>
      </div>

      {/* Overlay for mobile */}
      {isMobileOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/60 z-50 backdrop-blur-sm transition-opacity"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside className={`fixed md:sticky top-0 left-0 h-screen w-64 bg-background border-r border-border flex flex-col shrink-0 z-50 transition-transform duration-300 ease-in-out ${isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        
        {/* Top Section (Workspace & Search) */}
        <div className="p-4 space-y-4">
          <Link href="/dashboard/settings?tab=workspace" className="flex items-center justify-between cursor-pointer hover:bg-muted p-1.5 -mx-1.5 rounded-lg transition-colors">
            <div className="flex items-center gap-3">
              <Image 
                src="/logo-s.png" 
                alt="S" 
                width={24} 
                height={24} 
                className="w-6 h-6 object-contain"
                priority
              />
              <div className="flex items-center gap-2">
                <span className="text-[14px] font-medium text-foreground tracking-tight line-clamp-1">{userName.split(' ')[0]}</span>
                <span className="px-1.5 py-0.5 rounded-md bg-muted text-foreground text-[10px] font-medium border border-border">{tier}</span>
              </div>
            </div>
            <ChevronsUpDown className="w-4 h-4 text-muted-foreground shrink-0" />
          </Link>

          <div className="relative group">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-foreground transition-colors" />
            <input 
              type="text" 
              placeholder="Find..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent border border-border rounded-md pl-9 pr-8 py-1.5 text-[14px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ring focus:ring-1 transition-all"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 border border-border rounded px-1.5 py-0.5 text-[10px] text-muted-foreground font-medium bg-muted/50 pointer-events-none">
              F
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 space-y-1.5 overflow-y-auto">
          {filteredItems.length > 0 ? (
            filteredItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center px-2.5 py-1.5 rounded-md text-[14px] font-medium transition-colors ${
                    isActive 
                      ? 'bg-muted text-foreground' 
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  <item.icon className={`w-[18px] h-[18px] mr-3 shrink-0 ${isActive ? 'text-foreground' : 'text-muted-foreground'}`} />
                  {item.name}
                </Link>
              );
            })
          ) : (
            <div className="px-3 py-4 text-[13px] text-muted-foreground text-center">
              No results found
            </div>
          )}
        </nav>

        {/* User Profile Footer */}
        <div className="p-3 border-t border-border flex items-center justify-between">
          <Link href="/dashboard/settings" className="flex items-center p-2 rounded-lg hover:bg-muted cursor-pointer transition-colors flex-1 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center text-white text-[13px] font-medium border border-input shrink-0">
              {initials}
            </div>
            <div className="ml-3 flex-1 overflow-hidden">
              <p className="text-[14px] font-medium text-foreground truncate">{userName}</p>
              <p className="text-[12px] text-muted-foreground truncate">{tier} Plan</p>
            </div>
          </Link>
          <button 
            onClick={handleLogout}
            title="Logout"
            className="p-2 rounded-lg text-muted-foreground hover:bg-red-500/10 hover:text-red-500 transition-colors shrink-0"
          >
            <LogOut className="w-[18px] h-[18px]" />
          </button>
        </div>
      </aside>
    </>
  );
}
