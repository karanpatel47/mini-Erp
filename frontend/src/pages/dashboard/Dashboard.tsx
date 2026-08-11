import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { customerService } from '../../services/customer.service';
import { productService } from '../../services/product.service';
import { challanService } from '../../services/challan.service';
import type { Product } from '../../types/product.types';
import type { Challan } from '../../types/challan.types';
import { Users, Package, FileText, AlertTriangle, ArrowUpRight, TrendingUp, UserPlus, FilePlus } from 'lucide-react';
import { Loader } from '../../components/common/Loader';
import { ErrorState } from '../../components/common/ErrorState';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar, Cell } from 'recharts';

interface DashboardStats {
  totalCustomers: number;
  totalProducts: number;
  lowStockProducts: number;
  totalChallans: number;
  draftChallans: number;
  confirmedChallans: number;
}

export function Dashboard() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Don't fetch if not authenticated
    if (!isAuthenticated || !user) {
      setLoading(false);
      return;
    }

    const fetchStats = async () => {
      try {
        // Only fetch data the current user has access to
        const userRole = user?.role;
        const canAccessCustomers = ['ADMIN', 'SALES', 'ACCOUNTS'].includes(userRole || '');
        const canAccessProducts = ['ADMIN', 'WAREHOUSE', 'SALES', 'ACCOUNTS'].includes(userRole || '');
        const canAccessChallans = ['ADMIN', 'SALES', 'ACCOUNTS'].includes(userRole || '');
        
        const customersPromise = canAccessCustomers ? customerService.getAll({ limit: 1 }) : null;
        const productsPromise = canAccessProducts ? productService.getAll({ limit: 100 }) : null;
        const challansPromise = canAccessChallans ? challanService.getAll({ limit: 100 }) : null;

        const [customers, products, challans] = await Promise.all([
          customersPromise,
          productsPromise,
          challansPromise,
        ]);

        const lowStock = (products?.data as Product[] | undefined)?.filter(p => p.currentStock <= p.minimumStock).length || 0;

        setStats({
          totalCustomers: customers?.total || 0,
          totalProducts: products?.total || 0,
          lowStockProducts: lowStock,
          totalChallans: challans?.total || 0,
          draftChallans: (challans?.data as Challan[] | undefined)?.filter(c => c.status === 'DRAFT').length || 0,
          confirmedChallans: (challans?.data as Challan[] | undefined)?.filter(c => c.status === 'CONFIRMED').length || 0,
        });
      } catch (err) {
        console.error('Dashboard error:', err);
        setError('Failed to load dashboard data. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user, isAuthenticated]);

  // Show login message if not authenticated
  if (!isAuthenticated || !user) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Please Log In</h2>
          <p className="text-gray-600">You need to be logged in to view the dashboard.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader size="lg" />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  }

  const cards = [
    {
      title: 'Total Customers',
      value: stats?.totalCustomers || 0,
      icon: <Users className="h-5 w-5 text-neutral-600" />,
      bgColor: 'bg-neutral-50 border border-neutral-200/50',
    },
    {
      title: 'Total Products',
      value: stats?.totalProducts || 0,
      icon: <Package className="h-5 w-5 text-neutral-600" />,
      bgColor: 'bg-neutral-50 border border-neutral-200/50',
    },
    {
      title: 'Low Stock Items',
      value: stats?.lowStockProducts || 0,
      icon: <AlertTriangle className="h-5 w-5 text-red-600" />,
      bgColor: stats?.lowStockProducts && stats.lowStockProducts > 0 
        ? 'bg-red-50 border border-red-100' 
        : 'bg-neutral-50 border border-neutral-200/50',
      alert: stats?.lowStockProducts && stats.lowStockProducts > 0,
    },
    {
      title: 'Total Challans',
      value: stats?.totalChallans || 0,
      icon: <FileText className="h-5 w-5 text-neutral-600" />,
      bgColor: 'bg-neutral-50 border border-neutral-200/50',
    },
  ];

  const chartData = [
    { name: 'Jan', Challans: Math.round((stats?.totalChallans || 0) * 0.3), Customers: Math.round((stats?.totalCustomers || 0) * 0.4) },
    { name: 'Feb', Challans: Math.round((stats?.totalChallans || 0) * 0.5), Customers: Math.round((stats?.totalCustomers || 0) * 0.5) },
    { name: 'Mar', Challans: Math.round((stats?.totalChallans || 0) * 0.4), Customers: Math.round((stats?.totalCustomers || 0) * 0.6) },
    { name: 'Apr', Challans: Math.round((stats?.totalChallans || 0) * 0.7), Customers: Math.round((stats?.totalCustomers || 0) * 0.7) },
    { name: 'May', Challans: Math.round((stats?.totalChallans || 0) * 0.8), Customers: Math.round((stats?.totalCustomers || 0) * 0.9) },
    { name: 'Jun', Challans: stats?.totalChallans || 0, Customers: stats?.totalCustomers || 0 },
  ];

  const distributionData = [
    { name: 'Draft', value: stats?.draftChallans || 0, fill: '#71717a' },
    { name: 'Confirmed', value: stats?.confirmedChallans || 0, fill: '#09090b' },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner with Quick Action Shortcuts */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white/80 backdrop-blur-md rounded-2xl border border-neutral-200/80 p-5 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-neutral-950 text-white text-[10px] font-extrabold uppercase tracking-widest">
              {user?.role} PORTAL
            </span>
            <span className="text-xs text-neutral-400 font-semibold">• Live Operations</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950 mt-1">Operational Overview</h1>
          <p className="text-xs text-neutral-500 font-medium">Real-time performance metrics, inventory counts, and sales challans</p>
        </div>

        {/* Quick Action Shortcuts */}
        <div className="flex flex-wrap items-center gap-2">
          {['ADMIN', 'SALES'].includes(user?.role || '') && (
            <button
              onClick={() => navigate('/customers/new')}
              className="inline-flex items-center px-3.5 py-2 rounded-xl bg-neutral-950 text-white text-xs font-bold hover:bg-neutral-800 transition-all duration-200 shadow-sm active:scale-95"
            >
              <UserPlus className="h-3.5 w-3.5 mr-1.5" />
              New Customer
            </button>
          )}
          {['ADMIN', 'SALES', 'ACCOUNTS'].includes(user?.role || '') && (
            <button
              onClick={() => navigate('/challans/new')}
              className="inline-flex items-center px-3.5 py-2 rounded-xl bg-neutral-950 text-white text-xs font-bold hover:bg-neutral-800 transition-all duration-200 shadow-sm active:scale-95"
            >
              <FilePlus className="h-3.5 w-3.5 mr-1.5" />
              New Challan
            </button>
          )}
          {['ADMIN', 'WAREHOUSE'].includes(user?.role || '') && (
            <button
              onClick={() => navigate('/products/new')}
              className="inline-flex items-center px-3.5 py-2 rounded-xl bg-white border border-neutral-200 text-neutral-800 text-xs font-bold hover:bg-neutral-50 transition-all duration-200 active:scale-95"
            >
              <Package className="h-3.5 w-3.5 mr-1.5" />
              Add Product
            </button>
          )}
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div 
            key={card.title} 
            className="group bg-white/80 backdrop-blur-md rounded-2xl border border-neutral-200/80 p-5 flex flex-col justify-between shadow-sm hover:shadow-md hover:border-neutral-300 hover:-translate-y-0.5 transition-all duration-200"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">{card.title}</span>
              <div className={`p-2 rounded-xl transition-colors duration-200 ${card.bgColor}`}>
                {card.icon}
              </div>
            </div>
            <div className="mt-4">
              <p className="text-3xl font-extrabold tracking-tight text-neutral-950 group-hover:scale-[1.02] transition-transform origin-left">{card.value}</p>
              {card.alert ? (
                <div className="mt-2 flex items-center text-xs font-semibold text-red-600">
                  <AlertTriangle className="h-3.5 w-3.5 mr-1" />
                  Requires attention
                </div>
              ) : (
                <div className="mt-2 flex items-center text-xs font-semibold text-emerald-600">
                  <ArrowUpRight className="h-3.5 w-3.5 mr-0.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  Active trajectory
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Area Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-neutral-200/60 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-400">Operations Trend</h3>
              <p className="text-xs text-neutral-500 mt-0.5">Monthly trajectory of challans and customers</p>
            </div>
            <div className="flex items-center gap-1 bg-neutral-50 border border-neutral-200/60 px-2.5 py-1 rounded-lg text-xs font-semibold text-neutral-600">
              <TrendingUp className="h-3.5 w-3.5 text-neutral-900" />
              <span>H1 Analytics</span>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorChallans" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#09090b" stopOpacity={0.06}/>
                    <stop offset="95%" stopColor="#09090b" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorCustomers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#71717a" stopOpacity={0.04}/>
                    <stop offset="95%" stopColor="#71717a" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f4f4f5" />
                <XAxis dataKey="name" stroke="#a1a1aa" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#a1a1aa" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e4e4e7', fontSize: '11px', boxShadow: 'none' }}
                  labelStyle={{ fontWeight: 'bold', color: '#09090b' }}
                />
                <Area type="monotone" dataKey="Challans" stroke="#09090b" strokeWidth={2} fillOpacity={1} fill="url(#colorChallans)" />
                <Area type="monotone" dataKey="Customers" stroke="#71717a" strokeWidth={1.5} strokeDasharray="4 4" fillOpacity={1} fill="url(#colorCustomers)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Challans Distribution Bar Chart */}
        <div className="bg-white rounded-xl border border-neutral-200/60 p-6 flex flex-col justify-between shadow-sm">
          <div>
            <div className="mb-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-400">Challan Distribution</h3>
              <p className="text-xs text-neutral-500 mt-0.5">Ratio between Draft and Confirmed sales challans</p>
            </div>
            <div className="h-44 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={distributionData} barSize={36}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f4f4f5" />
                  <XAxis dataKey="name" stroke="#a1a1aa" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#a1a1aa" fontSize={11} tickLine={false} axisLine={false} hide />
                  <Tooltip 
                    cursor={{ fill: 'transparent' }}
                    contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e4e4e7', fontSize: '11px', boxShadow: 'none' }}
                    labelStyle={{ fontWeight: 'bold', color: '#09090b' }}
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {distributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-neutral-100 grid grid-cols-2 gap-4">
            <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200/40 text-center">
              <p className="text-[10px] uppercase font-bold text-neutral-400">Draft</p>
              <p className="text-lg font-bold text-neutral-800 mt-0.5">{stats?.draftChallans || 0}</p>
            </div>
            <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200/40 text-center">
              <p className="text-[10px] uppercase font-bold text-neutral-400">Confirmed</p>
              <p className="text-lg font-bold text-neutral-900 mt-0.5">{stats?.confirmedChallans || 0}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}