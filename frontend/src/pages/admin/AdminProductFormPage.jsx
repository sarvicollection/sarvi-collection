import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Plus, Trash2, Upload } from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { resolveImageUrl } from '../../api/axiosClient';
import { useToast } from '../../context/ToastContext';
import PinPromptModal from '../../components/PinPromptModal';

export default function AdminProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [collections, setCollections] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    brand: '',
    description: '',
    collectionId: '',
    categoryId: '',
    subcategoryId: '',
    barcode: '',
    purchasePrice: '',
    price: '',
    discountPrice: '',
    stockQuantity: 0,
    active: true,
    images: [],
    variants: [],
  });

  const [newImageUrl, setNewImageUrl] = useState('');
  const [pendingFiles, setPendingFiles] = useState([]);
  const [showPurchase, setShowPurchase] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);

  useEffect(() => {
    setShowPurchase(false);
    Promise.all([adminApi.getCollections(), adminApi.getCategories()])
      .then(([cols, cats]) => {
        setCollections(cols || []);
        setCategories(cats || []);
      })
      .catch(() => {});

    if (isEdit) {
      adminApi
        .getProductById(id)
        .then((p) => {
          setForm({
            name: p.name || '',
            brand: p.brand || '',
            description: p.description || '',
            collectionId: p.collectionId ? String(p.collectionId) : '',
            categoryId: p.categoryId ? String(p.categoryId) : '',
            subcategoryId: p.subcategoryId ? String(p.subcategoryId) : '',
            barcode: p.barcode || '',
            purchasePrice: p.purchasePrice ?? '',
            price: p.price ?? '',
            discountPrice: p.discountPrice ?? '',
            stockQuantity: p.stockQuantity ?? 0,
            active: p.active,
            images: p.images || [],
            variants: p.variants || [],
          });
        })
        .catch(() => showToast('Failed to load product', 'error'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const filteredCategories = form.collectionId
    ? categories.filter((c) => !c.collectionId || String(c.collectionId) === String(form.collectionId))
    : categories;

  const selectedCategory = categories.find((c) => String(c.id) === String(form.categoryId));
  const subcategories = selectedCategory?.subcategories || [];

  const addImageUrl = () => {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    setForm((prev) => ({
      ...prev,
      images: [
        ...prev.images,
        {
          imageUrl: trimmed,
          altText: prev.name,
          primaryImage: prev.images.length === 0,
          displayOrder: prev.images.length,
        },
      ],
    }));
    setNewImageUrl('');
  };

  const removeImage = (index) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== index),
    }));
  };

  const addVariant = () => {
    setForm((prev) => ({
      ...prev,
      variants: [...prev.variants, { size: 'M', colour: 'Black', stockQuantity: 10, sku: '' }],
    }));
  };

  const updateVariant = (idx, field, value) => {
    setForm((prev) => {
      const updated = [...prev.variants];
      updated[idx] = { ...updated[idx], [field]: value };
      return { ...prev, variants: updated };
    });
  };

  const removeVariant = (idx) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        brand: form.brand || null,
        description: form.description || null,
        collectionId: form.collectionId ? Number(form.collectionId) : null,
        categoryId: Number(form.categoryId),
        subcategoryId: form.subcategoryId ? Number(form.subcategoryId) : null,
        barcode: form.barcode || null,
        purchasePrice: form.purchasePrice !== '' ? Number(form.purchasePrice) : 0,
        price: Number(form.price),
        discountPrice: form.discountPrice !== '' ? Number(form.discountPrice) : null,
        stockQuantity: Number(form.stockQuantity || 0),
        active: form.active,
        images: form.images.map((img, idx) => ({
          id: img.id || null,
          imageUrl: img.imageUrl,
          altText: img.altText || form.name,
          primaryImage: idx === 0,
          displayOrder: idx,
        })),
        variants: form.variants.map((v) => ({
          size: v.size,
          colour: v.colour,
          stockQuantity: Number(v.stockQuantity || 0),
          sku: v.sku || null,
        })),
      };

      let saved;
      if (isEdit) {
        saved = await adminApi.updateProduct(id, payload);
      } else {
        saved = await adminApi.createProduct(payload);
      }

      if (pendingFiles.length > 0 && saved?.id) {
        await adminApi.uploadProductImages(saved.id, pendingFiles);
      }

      showToast(isEdit ? 'Product updated' : 'Product created');
      navigate('/admin/products');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save product', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-sm text-[#7A6351]">Loading product...</div>;
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to="/admin/products"
          className="p-2 rounded-lg border border-[#E6D5B8] bg-white text-[#4A3525] hover:border-[#B8860B]"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#4A3525]">
            {isEdit ? 'Edit Product' : 'Add New Product'}
          </h1>
          <p className="text-sm text-[#7A6351]">
            Configure collection, category, barcode, pricing, images, and variants.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white border border-[#E6D5B8] rounded-xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-[#4A3525]">Product Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase text-[#5C3D2E] mb-1">
                Product Name *
              </label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Heavyweight Oversized Cotton Tee"
                className="w-full px-3.5 py-2 text-sm border border-[#E6D5B8] rounded-lg focus:outline-none focus:border-[#B8860B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#5C3D2E] mb-1">
                Collection
              </label>
              <select
                value={form.collectionId}
                onChange={(e) => setForm({ ...form, collectionId: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-[#E6D5B8] rounded-lg bg-white focus:outline-none focus:border-[#B8860B]"
              >
                <option value="">All / Unassigned</option>
                {collections.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#5C3D2E] mb-1">
                Barcode Number
              </label>
              <input
                value={form.barcode}
                onChange={(e) => setForm({ ...form, barcode: e.target.value })}
                placeholder="e.g. 8901234567890"
                className="w-full px-3.5 py-2 text-sm font-mono border border-[#E6D5B8] rounded-lg focus:outline-none focus:border-[#B8860B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#5C3D2E] mb-1">
                Category *
              </label>
              <select
                required
                value={form.categoryId}
                onChange={(e) =>
                  setForm({ ...form, categoryId: e.target.value, subcategoryId: '' })
                }
                className="w-full px-3.5 py-2 text-sm border border-[#E6D5B8] rounded-lg bg-white focus:outline-none focus:border-[#B8860B]"
              >
                <option value="">Select Category</option>
                {filteredCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#5C3D2E] mb-1">
                Brand
              </label>
              <input
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                placeholder="e.g. SARVI Studio"
                className="w-full px-3.5 py-2 text-sm border border-[#E6D5B8] rounded-lg focus:outline-none focus:border-[#B8860B]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold uppercase text-[#5C3D2E]">
                  Purchase Price (₹)
                </label>
                <button
                  type="button"
                  onClick={() => (showPurchase ? setShowPurchase(false) : setPinModalOpen(true))}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B8860B] hover:text-[#8B6508]"
                  title={showPurchase ? 'Hide Purchase Cost' : 'Show Purchase Cost'}
                >
                  {showPurchase ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" /> Hide
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" /> Show
                    </>
                  )}
                </button>
              </div>
              {showPurchase ? (
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.purchasePrice}
                  onChange={(e) => setForm({ ...form, purchasePrice: e.target.value })}
                  placeholder="Cost price"
                  className="w-full px-3.5 py-2 text-sm border border-[#E6D5B8] rounded-lg focus:outline-none focus:border-[#B8860B]"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setPinModalOpen(true)}
                  className="w-full px-3.5 py-2 text-sm text-left font-mono text-[#8C7462] bg-[#FBF7F0] border border-[#E6D5B8] rounded-lg hover:border-[#B8860B] flex items-center justify-between"
                  title="Enter PIN to view or edit Purchase Cost"
                >
                  <span>₹ ••••</span>
                  <Eye className="w-4 h-4 text-[#B8860B]" />
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#5C3D2E] mb-1">
                Selling Price (₹) *
              </label>
              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-[#E6D5B8] rounded-lg focus:outline-none focus:border-[#B8860B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#5C3D2E] mb-1">
                Discount (₹)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.discountPrice}
                onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
                placeholder="Optional discount amount"
                className="w-full px-3.5 py-2 text-sm border border-[#E6D5B8] rounded-lg focus:outline-none focus:border-[#B8860B]"
              />
              {form.price !== '' && form.discountPrice !== '' && Number(form.discountPrice) > 0 && (
                Number(form.discountPrice) <= Number(form.price) ? (
                  <p className="mt-1 text-xs text-emerald-700 font-medium">
                    Final price to pay: ₹{(Number(form.price) - Number(form.discountPrice)).toLocaleString('en-IN')}
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-red-600 font-medium">
                    Discount cannot exceed selling price
                  </p>
                )
              )}
            </div>

            <div className="sm:col-span-2 flex items-center gap-2 pt-1">
              <input
                id="activeCheck"
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
              />
              <label htmlFor="activeCheck" className="text-sm font-medium text-[#4A3525] cursor-pointer">
                Active (visible in Guest Storefront)
              </label>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase text-[#5C3D2E] mb-1">
                Description
              </label>
              <textarea
                rows="3"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-[#E6D5B8] rounded-lg focus:outline-none focus:border-[#B8860B]"
              />
            </div>
          </div>
        </div>

        {/* Images */}
        <div className="bg-white border border-[#E6D5B8] rounded-xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-[#4A3525]">Product Images</h2>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
              placeholder="Paste image URL (https://...)"
              className="flex-1 px-3.5 py-2 text-sm border border-[#E6D5B8] rounded-lg focus:outline-none focus:border-[#B8860B]"
            />
            <button
              type="button"
              onClick={addImageUrl}
              className="px-4 py-2 text-sm font-medium bg-[#F7EFE0] text-[#4A3525] border border-[#D4AF37]/50 rounded-lg hover:bg-[#EFE2C8]"
            >
              Add URL
            </button>
          </div>

          <div>
            <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#FBF7F0] border border-dashed border-[#B8860B]/60 rounded-lg cursor-pointer hover:bg-[#F7EFE0] text-[#4A3525]">
              <Upload className="w-4 h-4 text-[#B8860B]" />
              Upload Image Files ({pendingFiles.length} selected)
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => setPendingFiles(Array.from(e.target.files || []))}
                className="hidden"
              />
            </label>
          </div>

          {form.images.length > 0 && (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 pt-2">
              {form.images.map((img, idx) => (
                <div key={img.id || idx} className="relative aspect-[3/4] rounded-lg overflow-hidden border border-[#E6D5B8] bg-[#FBF7F0]">
                  <img
                    src={resolveImageUrl(img.imageUrl)}
                    alt="Product"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="absolute top-1.5 right-1.5 p-1 rounded-full bg-white/90 text-red-600 shadow"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Variants & Stock */}
        <div className="bg-white border border-[#E6D5B8] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#4A3525]">Sizes, Colours &amp; Stock</h2>
              <p className="text-xs text-[#7A6351]">
                Add size/colour variants or set base stock quantity.
              </p>
            </div>
            <button
              type="button"
              onClick={addVariant}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#B8860B] text-white rounded-lg hover:bg-[#9E7309]"
            >
              <Plus className="w-3.5 h-3.5" /> Add Variant
            </button>
          </div>

          {form.variants.length === 0 ? (
            <div className="max-w-xs">
              <label className="block text-xs font-semibold uppercase text-[#5C3D2E] mb-1">
                Base Stock Quantity
              </label>
              <input
                type="number"
                min="0"
                value={form.stockQuantity}
                onChange={(e) => setForm({ ...form, stockQuantity: Number(e.target.value) })}
                className="w-full px-3.5 py-2 text-sm border border-[#E6D5B8] rounded-lg"
              />
            </div>
          ) : (
            <div className="space-y-2">
              {form.variants.map((v, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    placeholder="Size (e.g. M)"
                    value={v.size || ''}
                    onChange={(e) => updateVariant(idx, 'size', e.target.value)}
                    className="col-span-3 px-2.5 py-2 text-sm border border-[#E6D5B8] rounded-lg"
                  />
                  <input
                    placeholder="Colour (e.g. Maroon)"
                    value={v.colour || ''}
                    onChange={(e) => updateVariant(idx, 'colour', e.target.value)}
                    className="col-span-4 px-2.5 py-2 text-sm border border-[#E6D5B8] rounded-lg"
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Stock"
                    value={v.stockQuantity ?? 0}
                    onChange={(e) => updateVariant(idx, 'stockQuantity', Number(e.target.value))}
                    className="col-span-2 px-2.5 py-2 text-sm border border-[#E6D5B8] rounded-lg"
                  />
                  <input
                    placeholder="SKU"
                    value={v.sku || ''}
                    onChange={(e) => updateVariant(idx, 'sku', e.target.value)}
                    className="col-span-2 px-2.5 py-2 text-sm border border-[#E6D5B8] rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => removeVariant(idx)}
                    className="col-span-1 p-2 text-[#8C7462] hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3">
          <Link
            to="/admin/products"
            className="px-5 py-2.5 text-sm font-medium border border-[#E6D5B8] rounded-lg bg-white text-[#5C3D2E] hover:bg-[#FBF7F0]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 text-sm font-semibold bg-[#5C3D2E] text-white rounded-lg hover:bg-[#4A3525] disabled:bg-neutral-400"
          >
            {saving ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
          </button>
        </div>
      </form>
      <PinPromptModal
        open={pinModalOpen}
        title="Unlock Purchase Cost"
        description="Enter your 4-digit privacy PIN to view or edit purchase price."
        onSuccess={() => setShowPurchase(true)}
        onClose={() => setPinModalOpen(false)}
      />
    </div>
  );
}
