import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { useToast } from '../../context/ToastContext';

export default function AdminInventoryPage() {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);

  const load = () => {
    setLoading(true);
    adminApi
      .getProducts()
      .then((data) => setProducts(data || []))
      .catch(() => showToast('Failed to load inventory', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const updateProductStock = (productId, val) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, stockQuantity: Number(val) } : p))
    );
  };

  const updateVariantStock = (productId, variantId, val) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? {
              ...p,
              variants: p.variants.map((v) =>
                v.id === variantId ? { ...v, stockQuantity: Number(val) } : v
              ),
            }
          : p
      )
    );
  };

  const handleSave = async (product) => {
    setSavingId(product.id);
    try {
      await adminApi.updateInventory(product.id, {
        stockQuantity: product.stockQuantity,
        variants: product.variants?.map((v) => ({
          size: v.size,
          colour: v.colour,
          colourHex: v.colourHex,
          stockQuantity: v.stockQuantity,
          sku: v.sku,
        })),
      });
      showToast(`Updated stock for ${product.name}`);
      load();
    } catch {
      showToast('Failed to update inventory', 'error');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-950">Inventory Management</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Update stock levels across products and size/colour variants.
        </p>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-neutral-500">Loading inventory...</div>
      ) : products.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-xl p-8 text-center text-sm text-neutral-500">
          No products in inventory yet.
        </div>
      ) : (
        <div className="space-y-4">
          {products.map((product) => (
            <div
              key={product.id}
              className="bg-white border border-neutral-200 rounded-xl p-5 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-neutral-950">{product.name}</h3>
                  <p className="text-xs text-neutral-500">
                    {product.categoryName} · Total Stock: {product.stockQuantity ?? 0}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={savingId === product.id}
                  onClick={() => handleSave(product)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-neutral-950 text-white rounded-md hover:bg-neutral-800 disabled:bg-neutral-400 self-start"
                >
                  <Save className="w-3.5 h-3.5" />
                  {savingId === product.id ? 'Saving...' : 'Save Stock'}
                </button>
              </div>

              {product.variants?.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {product.variants.map((v) => (
                    <div
                      key={v.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-lg bg-neutral-50 border border-neutral-200"
                    >
                      <div className="text-xs">
                        <p className="font-semibold text-neutral-900">
                          {v.size || 'One Size'} · {v.colour || 'Standard'}
                        </p>
                        {v.sku && <p className="text-neutral-400">SKU: {v.sku}</p>}
                      </div>
                      <input
                        type="number"
                        min="0"
                        value={v.stockQuantity ?? 0}
                        onChange={(e) => updateVariantStock(product.id, v.id, e.target.value)}
                        className="w-20 px-2.5 py-1.5 text-sm border border-neutral-300 rounded-md bg-white text-right"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <span className="text-xs font-medium text-neutral-600">Base Stock:</span>
                  <input
                    type="number"
                    min="0"
                    value={product.stockQuantity ?? 0}
                    onChange={(e) => updateProductStock(product.id, e.target.value)}
                    className="w-24 px-2.5 py-1.5 text-sm border border-neutral-300 rounded-md"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

