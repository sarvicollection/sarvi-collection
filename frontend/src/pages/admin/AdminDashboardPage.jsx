import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Boxes,
  Receipt,
  IndianRupee,
  AlertTriangle,
  TrendingUp,
  Eye,
  EyeOff,
  Plus,
} from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import PinPromptModal from '../../components/PinPromptModal';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showProfit, setShowProfit] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);

  useEffect(() => {
    adminApi
      .getDashboardStats()
      .then(setStats)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    {
      label: 'Total Products',
      value: stats?.totalProducts ?? 0,
      sub: `${stats?.activeProducts ?? 0} active in store`,
      icon: Package,
      to: '/admin/products',
    },
    {
      label: 'Total Stock Units',
      value: stats?.totalStockUnits ?? 0,
      sub: `${stats?.totalCollections ?? 0} collections · ${stats?.totalCategories ?? 0} categories`,
      icon: Boxes,
      to: '/admin/products',
    },
    {
      label: 'Total Bills',
      value: stats?.totalBills ?? 0,
      sub: `${stats?.totalOrders ?? 0} online orders`,
      icon: Receipt,
      to: '/admin/sales',
    },
    {
      label: 'Sales Today',
      value: `₹${(stats?.salesToday ?? 0).toLocaleString('en-IN')}`,
      sub: 'POS billing revenue today',
      icon: IndianRupee,
      to: '/admin/sales',
    },
    {
      label: 'Low Stock Items',
      value: stats?.lowStockCount ?? 0,
      sub: `${stats?.outOfStockCount ?? 0} out of stock`,
      icon: AlertTriangle,
      to: '/admin/products',
    },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#4A3525]">Dashboard</h1>
          <p className="mt-1 text-sm text-[#7A6351]">
            Real-time overview of inventory, retail billing, and store performance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/admin/billing"
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#B8860B] text-white text-sm font-medium rounded-lg hover:bg-[#9E7309] transition-colors"
          >
            <Receipt className="w-4 h-4" /> New Bill (POS)
          </Link>
          <Link
            to="/admin/products/new"
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#5C3D2E] text-white text-sm font-medium rounded-lg hover:bg-[#4A3525] transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Product
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-28 bg-white border border-[#E6D5B8] rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.label}
                to={card.to}
                className="bg-white border border-[#E6D5B8] rounded-xl p-5 hover:border-[#B8860B] transition-colors flex items-start justify-between shadow-[0_1px_2px_rgba(92,61,46,0.04)]"
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8C7462]">
                    {card.label}
                  </p>
                  <p className="mt-2 text-2xl font-bold text-[#4A3525]">{card.value}</p>
                  <p className="mt-1 text-xs text-[#7A6351]">{card.sub}</p>
                </div>
                <div className="p-2.5 rounded-lg bg-[#FBF7F0] border border-[#E6D5B8] text-[#B8860B]">
                  <Icon className="w-5 h-5" />
                </div>
              </Link>
            );
          })}

          {/* Estimated Gross Profit with Show/Hide Toggle */}
          <div className="bg-white border border-[#D4AF37]/70 rounded-xl p-5 flex items-start justify-between shadow-[0_1px_2px_rgba(92,61,46,0.04)]">
            <div>
              <div className="flex items-center gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8C7462]">
                  Estimated Gross Profit
                </p>
              </div>
              <p className="mt-2 text-2xl font-bold text-[#4A3525]">
                {showProfit
                  ? `₹${(stats?.estimatedGrossProfit ?? 0).toLocaleString('en-IN')}`
                  : '₹ ••••••'}
              </p>
              <button
                type="button"
                onClick={() => {
                  if (showProfit) {
                    setShowProfit(false);
                  } else {
                    setPinModalOpen(true);
                  }
                }}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#B8860B] hover:text-[#8B6508]"
              >
                {showProfit ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" /> Hide Estimated Profit
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" /> Show Estimated Profit
                  </>
                )}
              </button>
            </div>
            <div className="p-2.5 rounded-lg bg-[#F7EFE0] border border-[#D4AF37]/50 text-[#B8860B]">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
        </div>
      )}

      {/* Quick Navigation */}
      <div className="bg-white border border-[#E6D5B8] rounded-xl p-6">
        <h2 className="text-sm font-semibold text-[#4A3525] mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Link
            to="/admin/billing"
            className="flex items-center gap-2.5 p-3 rounded-lg border border-[#E6D5B8] bg-[#FBF7F0]/60 hover:border-[#B8860B] text-sm font-medium text-[#4A3525]"
          >
            <Receipt className="w-4 h-4 text-[#B8860B]" /> Open POS Billing
          </Link>
          <Link
            to="/admin/products/new"
            className="flex items-center gap-2.5 p-3 rounded-lg border border-[#E6D5B8] bg-[#FBF7F0]/60 hover:border-[#B8860B] text-sm font-medium text-[#4A3525]"
          >
            <Plus className="w-4 h-4 text-[#B8860B]" /> Add New Product
          </Link>
          <Link
            to="/admin/collections"
            className="flex items-center gap-2.5 p-3 rounded-lg border border-[#E6D5B8] bg-[#FBF7F0]/60 hover:border-[#B8860B] text-sm font-medium text-[#4A3525]"
          >
            <Boxes className="w-4 h-4 text-[#B8860B]" /> Manage Collections
          </Link>
          <Link
            to="/admin/sales"
            className="flex items-center gap-2.5 p-3 rounded-lg border border-[#E6D5B8] bg-[#FBF7F0]/60 hover:border-[#B8860B] text-sm font-medium text-[#4A3525]"
          >
            <TrendingUp className="w-4 h-4 text-[#B8860B]" /> View Sales History
          </Link>
        </div>
      </div>
      <PinPromptModal
        open={pinModalOpen}
        title="Unlock Estimated Profit"
        description="Enter your 4-digit privacy PIN to view estimated gross profit."
        onSuccess={() => setShowProfit(true)}
        onClose={() => setPinModalOpen(false)}
      />
    </div>
  );
}
