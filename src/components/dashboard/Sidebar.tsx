'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Briefcase, 
  FileText, 
  Users, 
  Settings,
  LogOut,
  ChevronDown,
  PenTool
} from 'lucide-react';

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Matters', href: '/dashboard/matters', icon: Briefcase },
  { name: 'Documents', href: '/dashboard/documents', icon: FileText },
  { name: 'Document Studio', href: '/dashboard/document-studio', icon: PenTool },
  { name: 'Clients', href: '/dashboard/clients', icon: Users },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
];

export default function Sidebar({ userName = 'User', initials = 'U' }: { userName?: string, initials?: string }) {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-[#050505] border-r border-[#1F1F1F] flex flex-col h-screen sticky top-0 shrink-0">
      {/* Workspace Selector */}
      <div className="h-16 flex items-center px-6 border-b border-[#1F1F1F] cursor-pointer hover:bg-[#FFFFFF]/5 transition-colors">
        <div className="w-8 h-8 bg-[#F97316] rounded-md flex items-center justify-center text-white font-bold text-sm mr-3 shadow-[0_0_15px_rgba(249,115,22,0.3)]">
          S
        </div>
        <div className="flex-1">
          <h2 className="text-[#FFFFFF] text-sm font-semibold tracking-wide">Specter Legal</h2>
          <p className="text-[#A1A1AA] text-xs">Workspace</p>
        </div>
        <ChevronDown className="w-4 h-4 text-[#A1A1AA]" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
        <div className="px-3 mb-2 text-xs font-semibold text-[#52525B] uppercase tracking-wider">
          Menu
        </div>
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center px-3 py-2.5 rounded-lg text-[15px] font-medium transition-all duration-200 group ${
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
        <div className="flex items-center p-2 rounded-lg hover:bg-[#FFFFFF]/5 cursor-pointer transition-colors">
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
  );
}
