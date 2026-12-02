import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2, Eye, EyeOff } from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { resolveImageUrl } from '../../api/axiosClient';
import { useToast } from '../../context/ToastContext';
import PinPromptModal from '../../components/PinPromptModal';

export default function AdminProductsPage() {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [loading, setLoading] = useState(true);
  const [showPurchase, setShowPurchase] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [prods, cats] = await Promise.all([
        adminApi.getProducts({ search, categoryId }),
        adminApi.getCategories(),
      ]);
      setProducts(prods || []);
      setCategories(cats || []);
    } catch {
      showToast('Failed to load products', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [categoryId]);

  const handleSearch = (e) => {
    e.preventDefault();
    load();
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete product "${product.name}"?`)) return;
    try {
      await adminApi.deleteProduct(product.id);
      showToast('Product deleted');
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete product', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#4A3525]">Products</h1>
          <p className="mt-1 text-sm text-[#7A6351]">
            Manage inventory, barcodes, purchase/selling prices, images, and variants.
          </p>
        </div>
        <Link
          to="/admin/products/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#5C3D2E] text-white text-sm font-medium rounded-lg hover:bg-[#4A3525] self-start"
        >
          <Plus className="w-4 h-4" /> Add Product
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleSearch} className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#8C7462] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, brand, or barcode..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-[#E6D5B8] rounded-lg bg-white focus:outline-none focus:border-[#B8860B]"
          />
        </form>

        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="px-3.5 py-2 text-sm border border-[#E6D5B8] rounded-lg bg-white focus:outline-none focus:border-[#B8860B]"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.collectionName ? `${c.collectionName} — ` : ''}{c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-[#E6D5B8] rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(92,61,46,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FBF7F0] border-b border-[#E6D5B8] text-xs uppercase text-[#7A6351]">
              <tr>
                <th className="px-4 py-3.5 font-semibold">Product</th>
                <th className="px-4 py-3.5 font-semibold">Collection / Category</th>
                <th className="px-4 py-3.5 font-semibold">Barcode</th>
                <th className="px-4 py-3.5 font-semibold">
                  <button
                    type="button"
                    onClick={() => {
                      if (showPurchase) {
                        setShowPurchase(false);
                      } else {
                        setPinModalOpen(true);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 uppercase hover:text-[#4A3525]"
                    title={showPurchase ? 'Hide Purchase Cost' : 'Show Purchase Cost'}
                  >
                    <span>Purchase</span>
                    {showPurchase ? (
                      <EyeOff className="w-3.5 h-3.5 text-[#B8860B]" />
                    ) : (
                      <Eye className="w-3.5 h-3.5 text-[#B8860B]" />
                    )}
                  </button>
                </th>
                <th className="px-4 py-3.5 font-semibold">Selling</th>
                <th className="px-4 py-3.5 font-semibold">Stock</th>
                <th className="px-4 py-3.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E4D0]">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-5 py-8 text-center text-[#8C7462]">
                    Loading products...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-5 py-8 text-center text-[#7A6351]">
                    No products found. Click "Add Product" to create your first item.
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  const thumb = p.images?.[0]?.imageUrl;
                  return (
                    <tr key={p.id} className="hover:bg-[#FBF7F0]/50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-12 rounded bg-[#F7EFE0] border border-[#E6D5B8] overflow-hidden shrink-0">
                            {thumb && (
                              <img
                                src={resolveImageUrl(thumb)}
                                alt={p.name}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-[#4A3525]">{p.name}</p>
                            <p className="text-xs text-[#8C7462]">
                              {p.availableSizes?.length ? `Sizes: ${p.availableSizes.join(', ')}` : ''}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[#5C3D2E] text-xs">
                        {p.collectionName && (
                          <span className="font-semibold text-[#B8860B]">{p.collectionName} · </span>
                        )}
                        {p.categoryName}
                        {p.subcategoryName ? ` / ${p.subcategoryName}` : ''}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#7A6351]">
                        {p.barcode || '—'}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#7A6351]">
                        {showPurchase ? (
                          `₹${(p.purchasePrice ?? 0).toLocaleString('en-IN')}`
                        ) : (
                          <button
                            type="button"
                            onClick={() => setPinModalOpen(true)}
                            className="font-mono text-[#8C7462] hover:text-[#B8860B]"
                            title="Enter PIN to view Purchase Cost"
                          >
                            ₹ ••••
                          </button>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-[#4A3525]">
                          ₹{(p.price ?? 0).toLocaleString('en-IN')}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                            (p.stockQuantity ?? 0) <= 0
                              ? 'bg-red-50 text-red-700'
                              : (p.stockQuantity ?? 0) <= 5
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {p.stockQuantity ?? 0}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <Link
                          to={`/admin/products/${p.id}/edit`}
                          className="inline-flex p-1.5 text-[#5C3D2E] hover:text-[#B8860B]"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(p)}
                          className="p-1.5 text-[#8C7462] hover:text-red-600"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      <PinPromptModal
        open={pinModalOpen}
        title="Unlock Purchase Cost"
        description="Enter your 4-digit privacy PIN to view purchase prices."
        onSuccess={() => setShowPurchase(true)}
        onClose={() => setPinModalOpen(false)}
      />
    </div>
  );
}
