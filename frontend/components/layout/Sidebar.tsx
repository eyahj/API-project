'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  UserCircle, 
  FileText, 
  MapPin, 
  LogOut, 
  Settings,
  PlusCircle,
  Stethoscope
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';

export function Sidebar() {
  const pathname = usePathname();
  const { logout, user } = useAuth();
  
  const links = [
    { name: 'Tableau de bord', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Mes Procédures', href: '/dashboard/procedures', icon: FileText },
    { name: 'Mon Profil', href: '/dashboard/profile', icon: UserCircle },
    { name: 'Ma Filière', href: '/section-b', icon: Stethoscope }, // Link to public section for now
    { name: 'Prestataires', href: '/section-e', icon: MapPin }, // Link to public section for now
  ];

  return (
    <div className="flex flex-col h-full bg-slate-900 text-white w-64 shrink-0 transition-all duration-300">
      <div className="p-6 border-b border-slate-800">
        <Link href="/" className="flex items-center space-x-2">
          <div className="h-8 w-8 rounded bg-blue-600 flex items-center justify-center text-white font-bold">
            C
          </div>
          <span className="text-xl font-bold tracking-tight">Espace Assuré</span>
        </Link>
      </div>

      <div className="flex-1 py-6 px-3 space-y-1">
        {links.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link key={link.href} href={link.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:text-white hover:bg-slate-800"
                )}
              >
                <link.icon className="h-5 w-5" />
                {link.name}
              </div>
            </Link>
          );
        })}
        
        <div className="pt-4 mt-4 border-t border-slate-800">
          <Link href="/dashboard/procedures/new">
            <Button className="w-full gap-2 bg-green-600 hover:bg-green-700 text-white border-none">
              <PlusCircle className="h-4 w-4" />
              Nouvelle demande
            </Button>
          </Link>
        </div>
      </div>

      <div className="p-4 border-t border-slate-800 bg-slate-950">
        <div className="flex items-center gap-3 mb-4">
          <div className="h-10 w-10 rounded-full bg-slate-800 flex items-center justify-center">
            <span className="font-bold text-slate-300">
              {user?.first_name?.charAt(0) || 'U'}
            </span>
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-medium truncate">{user?.first_name} {user?.last_name}</p>
            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          </div>
        </div>
        <Button 
          variant="ghost" 
          className="w-full justify-start gap-2 text-red-400 hover:text-red-300 hover:bg-red-950/30 pl-2"
          onClick={() => logout()}
        >
          <LogOut className="h-4 w-4" />
          Se déconnecter
        </Button>
      </div>
    </div>
  );
}
