import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Layers,
  Receipt,
  History,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/collections', label: 'Collections', icon: Layers },
  { to: '/admin/billing', label: 'Billing', icon: Receipt },
  { to: '/admin/sales', label: 'Sales History', icon: History },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white">
      <div className="h-20 px-6 flex items-center justify-between border-b border-[#E6D5B8]">
        <Link to="/admin" className="flex items-center gap-2.5">
          <img
            src="/sarvi-logo.jpg"
            alt="Sarvi Collection"
            className="w-10 h-10 rounded-full object-cover border border-[#D4AF37]"
          />
          <div>
            <span className="block text-sm font-bold tracking-[0.14em] uppercase text-[#4A3525]">
              SARVI
            </span>
            <span className="block text-[10px] font-semibold tracking-[0.2em] uppercase text-[#B8860B]">
              Collection
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1 text-[#7A6351]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#F7EFE0] text-[#4A3525] border border-[#D4AF37]/50 shadow-xs font-semibold'
                    : 'text-[#6B5444] hover:bg-[#FBF7F0] hover:text-[#4A3525]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#B8860B]' : 'text-[#8C7462]'}`} />
                  {item.label}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#E6D5B8] space-y-2">
        <Link
          to="/"
          className="flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-[#5C3D2E] bg-[#FBF7F0] border border-[#E6D5B8] hover:border-[#D4AF37] transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5 text-[#B8860B]" /> Switch to Guest Mode
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-xs font-medium text-red-700 hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" /> Sign Out ({admin?.username})
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FBF7F0] flex">
      {/* Fixed Left Sidebar (Desktop) */}
      <aside className="hidden lg:block w-64 fixed inset-y-0 left-0 bg-white border-r border-[#E6D5B8] z-30">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 lg:hidden flex">
          <aside className="w-64 bg-white h-full shadow-xl border-r border-[#E6D5B8]">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="h-16 bg-white/90 backdrop-blur border-b border-[#E6D5B8] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 -ml-2 text-[#4A3525]"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="hidden lg:block text-xs font-medium text-[#8C7462]">
            Admin Management Portal
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#5C3D2E] bg-[#FBF7F0] border border-[#E6D5B8] rounded-full hover:border-[#D4AF37]"
            >
              <ExternalLink className="w-3 h-3 text-[#B8860B]" /> Guest Storefront
            </Link>
            <div className="text-xs text-[#7A6351]">
              <span className="font-semibold text-[#4A3525]">{admin?.fullName || admin?.username}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
