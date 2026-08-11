import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Package, 
  Warehouse, 
  FileText,
  LogOut,
  X
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface NavItem {
  name: string;
  path: string;
  icon: React.ReactNode;
  roles: string[];
}

const navItems: NavItem[] = [
  { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard className="h-5 w-5" />, roles: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'] },
  { name: 'Customers', path: '/customers', icon: <Users className="h-5 w-5" />, roles: ['ADMIN', 'SALES'] },
  { name: 'Products', path: '/products', icon: <Package className="h-5 w-5" />, roles: ['ADMIN', 'WAREHOUSE'] },
  { name: 'Inventory', path: '/inventory', icon: <Warehouse className="h-5 w-5" />, roles: ['ADMIN', 'WAREHOUSE'] },
  { name: 'Challans', path: '/challans', icon: <FileText className="h-5 w-5" />, roles: ['ADMIN', 'SALES', 'ACCOUNTS'] },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ isOpen = true, onClose }: SidebarProps) {
  const location = useLocation();
  const { user, logout } = useAuth();

  const filteredNavItems = navItems.filter(item => 
    user && item.roles.includes(user.role)
  );

  const handleLinkClick = () => {
    if (onClose) onClose();
  };

  return (
    <div className={`
      fixed inset-y-0 left-0 z-40 w-64 bg-white/90 backdrop-blur-md border-r border-neutral-200/80 transform transition-transform duration-300 ease-in-out
      md:relative md:translate-x-0 flex flex-col justify-between
      ${isOpen ? 'translate-x-0' : '-translate-x-full'}
    `}>
      <div>
        <div className="flex items-center justify-between p-6 border-b border-neutral-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <h1 className="text-xl font-extrabold tracking-tight text-neutral-950">Fundsroom</h1>
            </div>
            <p className="text-xs font-semibold text-neutral-500 mt-1">{user?.name}</p>
            <p className="text-[9px] uppercase tracking-widest text-neutral-400 font-extrabold mt-0.5">{user?.role} PORTAL</p>
          </div>
          <button
            onClick={onClose}
            className="md:hidden p-2 text-neutral-400 hover:text-neutral-800 rounded-lg"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="px-3 py-5">
          <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-2">Navigation</p>
          <ul className="space-y-1">
            {filteredNavItems.map((item) => {
              const isActive = location.pathname === item.path || 
                (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
              
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    onClick={handleLinkClick}
                    className={`flex items-center px-3.5 py-2.5 rounded-xl transition-all duration-200 group ${
                      isActive 
                        ? 'bg-neutral-950 text-white shadow-md shadow-neutral-950/10 font-semibold' 
                        : 'text-neutral-600 hover:bg-neutral-100/70 hover:text-neutral-950 font-medium'
                    }`}
                  >
                    <span className={`transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-white' : 'text-neutral-400 group-hover:text-neutral-900'}`}>
                      {item.icon}
                    </span>
                    <span className="ml-3 text-sm tracking-tight">{item.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="p-4 border-t border-neutral-100">
        <button
          onClick={() => {
            logout();
            handleLinkClick();
          }}
          className="flex items-center w-full px-3.5 py-2.5 text-neutral-500 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all duration-200 font-medium text-sm group"
        >
          <LogOut className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
          <span className="ml-3 font-semibold text-xs">Sign Out</span>
        </button>
      </div>
    </div>
  );
}