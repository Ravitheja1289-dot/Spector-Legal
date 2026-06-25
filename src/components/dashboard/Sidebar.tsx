'use client';

import { useState } from 'react';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';
import { 
  LayoutDashboard, 
  Briefcase, 
  FileText, 
  Users, 
  Settings,
  LogOut,
  ChevronDown,
  PenTool,
  Menu,
  X
} from 'lucide-react';

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Cases', href: '/dashboard/matters', icon: Briefcase },
  { name: 'Documents', href: '/dashboard/documents', icon: FileText },
  { name: 'Document Studio', href: '/dashboard/document-studio', icon: PenTool },
  { name: 'Clients', href: '/dashboard/clients', icon: Users },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
];

export default function Sidebar({ userName = 'User', initials = 'U' }: { userName?: string, initials?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  // Hide sidebar on specific case view
  if (pathname.startsWith('/dashboard/matters/') && pathname !== '/dashboard/matters') {
    return null;
  }

  return (
    <>
      {/* Mobile Hamburger Button */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-[#050505] border-b border-[#1F1F1F] z-40 flex items-center px-4">
        <button onClick={() => setIsMobileOpen(true)} className="text-[#A1A1AA] hover:text-white p-2 -ml-2">
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center ml-2">
          <div className="w-6 h-6 bg-[#F97316] rounded flex items-center justify-center text-white font-bold text-[10px] mr-2">S</div>
          <span className="text-[13px] font-semibold tracking-wide text-white">Specter Legal</span>
        </div>
      </div>

      {/* Overlay for mobile */}
      {isMobileOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/60 z-50 backdrop-blur-sm transition-opacity"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside className={`fixed md:sticky top-0 left-0 h-screen w-60 bg-[#050505] border-r border-[#1F1F1F] flex flex-col shrink-0 z-50 transition-transform duration-300 ease-in-out ${isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        {/* Workspace Selector */}
        <div className="h-14 flex items-center justify-between px-4 border-b border-[#1F1F1F]">
          <div className="flex items-center cursor-pointer hover:opacity-80 transition-opacity">
            <div className="w-7 h-7 bg-[#F97316] rounded-md flex items-center justify-center text-white font-bold text-xs mr-3 shadow-[0_0_15px_rgba(249,115,22,0.3)]">
              S
            </div>
            <div>
              <h2 className="text-[#FFFFFF] text-[13px] font-semibold tracking-wide">Specter Legal</h2>
              <p className="text-[#A1A1AA] text-[11px]">Workspace</p>
            </div>
          </div>
          <button onClick={() => setIsMobileOpen(false)} className="md:hidden text-[#A1A1AA] hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
        <div className="px-3 mb-2 text-[11px] font-semibold text-[#52525B] uppercase tracking-wider">
          Menu
        </div>
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center px-3 py-2 rounded-md text-[13px] font-medium transition-all duration-200 group ${
                isActive 
                  ? 'bg-[#F97316]/10 text-[#F97316]' 
                  : 'text-[#A1A1AA] hover:bg-[#FFFFFF]/5 hover:text-[#FFFFFF]'
              }`}
            >
              <item.icon className={`w-5 h-5 mr-3 ${isActive ? 'text-[#F97316]' : 'text-[#A1A1AA] group-hover:text-[#FFFFFF]'}`} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-[#1F1F1F]">
        <div 
          className="flex items-center p-2 rounded-lg hover:bg-[#FFFFFF]/5 cursor-pointer transition-colors"
          onClick={handleLogout}
        >
          <div className="w-8 h-8 rounded-full bg-[#1F1F1F] flex items-center justify-center text-[#FFFFFF] text-[13px] font-medium border border-[#333333]">
            {initials}
          </div>
          <div className="ml-3 flex-1 overflow-hidden">
            <p className="text-[13px] font-medium text-[#FFFFFF] truncate">{userName}</p>
            <p className="text-[11px] text-[#A1A1AA] truncate">Managing Partner</p>
          </div>
          <LogOut className="w-4 h-4 text-[#A1A1AA] hover:text-[#FFFFFF] transition-colors shrink-0 ml-2" />
        </div>
      </div>
      </aside>
    </>
  );
}
