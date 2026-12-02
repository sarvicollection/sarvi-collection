import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Eye, Printer, Pencil, Trash2, X } from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { useToast } from '../../context/ToastContext';
import InvoicePrintable from '../../components/InvoicePrintable';

export default function AdminSalesHistoryPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [bills, setBills] = useState([]);
  const [settings, setSettings] = useState(null);
  const [search, setSearch] = useState('');
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedBill, setSelectedBill] = useState(null);

  const load = () => {
    setLoading(true);
    Promise.all([adminApi.getBills({ search, date }), adminApi.getSettings()])
      .then(([b, s]) => {
        setBills(b || []);
        setSettings(s);
      })
      .catch(() => showToast('Failed to load sales history', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [date]);

  const handleSearch = (e) => {
    e.preventDefault();
    load();
  };

  const handleReprint = (bill) => {
    setSelectedBill(bill);
    setTimeout(() => window.print(), 250);
  };

  const handleDelete = async (bill) => {
    if (!window.confirm(`Delete invoice "${bill.billNumber}"? Stock for its items will be restored.`)) {
      return;
    }
    try {
      await adminApi.deleteBill(bill.id);
      setBills((prev) => prev.filter((item) => item.id !== bill.id));
      if (selectedBill?.id === bill.id) setSelectedBill(null);
      showToast(`Invoice ${bill.billNumber} deleted and stock restored`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete invoice', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A3525]">Sales History</h1>
        <p className="mt-1 text-sm text-[#7A6351]">
          Search past POS invoices, filter by date, view details, and reprint receipts.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleSearch} className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#8C7462] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search invoice # or customer..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-[#E6D5B8] rounded-lg bg-white focus:outline-none focus:border-[#B8860B]"
          />
        </form>

        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="px-3.5 py-2 text-sm border border-[#E6D5B8] rounded-lg bg-white focus:outline-none focus:border-[#B8860B]"
        />
        {date && (
          <button
            type="button"
            onClick={() => setDate('')}
            className="px-3 py-2 text-xs font-medium text-[#7A6351] hover:text-[#4A3525]"
          >
            Clear Date
          </button>
        )}
      </div>

      <div className="bg-white border border-[#E6D5B8] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FBF7F0] border-b border-[#E6D5B8] text-xs uppercase text-[#7A6351]">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Invoice #</th>
                <th className="px-5 py-3.5 font-semibold">Customer</th>
                <th className="px-5 py-3.5 font-semibold">Date</th>
                <th className="px-5 py-3.5 font-semibold">Items</th>
                <th className="px-5 py-3.5 font-semibold">Payment</th>
                <th className="px-5 py-3.5 font-semibold">Total</th>
                <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E4D0]">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-5 py-8 text-center text-[#8C7462]">
                    Loading sales history...
                  </td>
                </tr>
              ) : bills.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-5 py-8 text-center text-[#7A6351]">
                    No invoices found.
                  </td>
                </tr>
              ) : (
                bills.map((b) => (
                  <tr key={b.id} className="hover:bg-[#FBF7F0]/50">
                    <td className="px-5 py-3.5 font-mono font-semibold text-[#4A3525]">
                      {b.billNumber}
                    </td>
                    <td className="px-5 py-3.5 text-[#5C3D2E]">{b.customerName}</td>
                    <td className="px-5 py-3.5 text-xs text-[#7A6351]">
                      {new Date(b.createdAt).toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5 text-[#5C3D2E]">{b.items?.length || 0}</td>
                    <td className="px-5 py-3.5">
                      <span className="px-2 py-0.5 text-xs font-medium rounded bg-[#F7EFE0] text-[#5C3D2E]">
                        {b.paymentMethod}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-[#4A3525]">
                      ₹{b.grandTotal.toLocaleString('en-IN')}
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-1">
                      <button
                        type="button"
                        onClick={() => setSelectedBill(b)}
                        className="p-1.5 text-[#5C3D2E] hover:text-[#B8860B]"
                        title="View Invoice"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReprint(b)}
                        className="p-1.5 text-[#B8860B] hover:text-[#8B6508]"
                        title="Reprint Invoice"
                      >
                        <Printer className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/billing?edit=${b.id}`)}
                        className="p-1.5 text-[#5C3D2E] hover:text-[#B8860B]"
                        title="Edit Invoice"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(b)}
                        className="p-1.5 text-red-600 hover:text-red-800"
                        title="Delete Invoice"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedBill && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E6D5B8] rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#4A3525]">Invoice {selectedBill.billNumber}</h3>
              <button type="button" onClick={() => setSelectedBill(null)}>
                <X className="w-5 h-5 text-[#7A6351]" />
              </button>
            </div>

            <InvoicePrintable bill={selectedBill} settings={settings} />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedBill(null)}
                className="px-4 py-2 text-sm border border-[#E6D5B8] rounded-lg"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-[#5C3D2E] text-white rounded-lg"
              >
                <Printer className="w-4 h-4" /> Print
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

