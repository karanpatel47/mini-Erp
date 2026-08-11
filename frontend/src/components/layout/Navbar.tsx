import { Bell, User, Menu } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface NavbarProps {
  onMenuClick?: () => void;
}

export function Navbar({ onMenuClick }: NavbarProps) {
  const { user } = useAuth();

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-neutral-200/80 sticky top-0 z-20">
      <div className="px-4 md:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center">
          <button
            onClick={onMenuClick}
            className="md:hidden p-2 text-neutral-500 hover:text-neutral-800 mr-2 rounded-lg"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <h2 className="text-base md:text-lg font-bold tracking-tight text-neutral-950">
              Welcome, {user?.name || 'User'}
            </h2>
            <p className="text-[11px] text-neutral-400 font-medium hidden sm:block">
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 md:space-x-3">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50/80 border border-emerald-200/60 text-[11px] font-semibold text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>System Online</span>
          </div>

          <button className="p-2 text-neutral-400 hover:text-neutral-800 transition-colors relative rounded-lg hover:bg-neutral-100/60">
            <Bell className="h-4.5 w-4.5" />
            <span className="absolute top-2 right-2 h-1.5 w-1.5 bg-neutral-900 rounded-full" />
          </button>
          
          <div className="flex items-center space-x-2 pl-2 border-l border-neutral-200/60">
            <div className="h-8 w-8 bg-neutral-950 text-white rounded-xl flex items-center justify-center font-bold text-xs shadow-sm">
              {user?.name ? user.name.charAt(0).toUpperCase() : <User className="h-4 w-4" />}
            </div>
            <div className="hidden md:block">
              <p className="text-xs font-bold text-neutral-900 tracking-tight">{user?.name}</p>
              <p className="text-[10px] text-neutral-400 font-bold uppercase">{user?.role}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}