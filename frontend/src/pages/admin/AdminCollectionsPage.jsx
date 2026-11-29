import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Upload, Image as ImageIcon } from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { resolveImageUrl } from '../../api/axiosClient';
import { useToast } from '../../context/ToastContext';

export default function AdminCollectionsPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState('collections');

  const [collections, setCollections] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modal, setModal] = useState({ open: false, type: '', editing: null });
  const [form, setForm] = useState({});
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [cols, cats] = await Promise.all([
        adminApi.getCollections(),
        adminApi.getCategories(),
      ]);
      setCollections(cols || []);
      setCategories(cats || []);
    } catch {
      showToast('Failed to load collections & categories', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openModal = (type, item = null) => {
    setModal({ open: true, type, editing: item });
    setImageFile(null);
    if (type === 'collection') {
      setForm({
        name: item?.name || '',
        description: item?.description || '',
        imageUrl: item?.imageUrl || '',
        displayOrder: item?.displayOrder ?? 0,
        active: item ? item.active : true,
      });
    } else {
      setForm({
        name: item?.name || '',
        description: item?.description || '',
        imageUrl: item?.imageUrl || '',
        collectionId: item?.collectionId
          ? String(item.collectionId)
          : collections[0]?.id
          ? String(collections[0].id)
          : '',
        displayOrder: item?.displayOrder ?? 0,
        active: item ? item.active : true,
      });
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal.type === 'collection') {
        const saved = modal.editing
          ? await adminApi.updateCollection(modal.editing.id, form)
          : await adminApi.createCollection(form);
        if (imageFile && saved?.id) {
          await adminApi.uploadCollectionImage(saved.id, imageFile);
        }
      } else {
        const payload = {
          ...form,
          collectionId: form.collectionId ? Number(form.collectionId) : null,
        };
        const saved = modal.editing
          ? await adminApi.updateCategory(modal.editing.id, payload)
          : await adminApi.createCategory(payload);
        if (imageFile && saved?.id) {
          await adminApi.uploadCategoryImage(saved.id, imageFile);
        }
      }
      showToast('Saved successfully');
      setModal({ open: false, type: '', editing: null });
      setImageFile(null);
      loadAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (type, item) => {
    if (!window.confirm(`Delete "${item.name}"?`)) return;
    try {
      if (type === 'collection') await adminApi.deleteCollection(item.id);
      else await adminApi.deleteCategory(item.id);
      showToast('Deleted');
      loadAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Cannot delete item', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#4A3525]">
            Collections &amp; Categories
          </h1>
          <p className="mt-1 text-sm text-[#7A6351]">
            Manage Collections and Categories with custom images.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openModal(tab === 'collections' ? 'collection' : 'category')}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#5C3D2E] text-white text-sm font-medium rounded-lg hover:bg-[#4A3525] self-start"
        >
          <Plus className="w-4 h-4" />
          Add {tab === 'collections' ? 'Collection' : 'Category'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[#E6D5B8]">
        {[
          { id: 'collections', label: `Collections (${collections.length})` },
          { id: 'categories', label: `Categories (${categories.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              tab === t.id
                ? 'border-[#B8860B] text-[#4A3525] font-semibold'
                : 'border-transparent text-[#8C7462] hover:text-[#4A3525]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tables */}
      <div className="bg-white border border-[#E6D5B8] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-sm text-[#8C7462]">Loading...</div>
          ) : tab === 'collections' ? (
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FBF7F0] border-b border-[#E6D5B8] text-xs uppercase text-[#7A6351]">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Image</th>
                  <th className="px-5 py-3.5 font-semibold">Collection</th>
                  <th className="px-5 py-3.5 font-semibold">Slug</th>
                  <th className="px-5 py-3.5 font-semibold">Categories</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E4D0]">
                {collections.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FBF7F0]/50">
                    <td className="px-5 py-3">
                      <div className="w-10 h-10 rounded-lg bg-[#F7EFE0] border border-[#E6D5B8] overflow-hidden flex items-center justify-center">
                        {c.imageUrl ? (
                          <img src={resolveImageUrl(c.imageUrl)} alt={c.name} className="w-full h-full object-cover" />
                        ) : (
                          <ImageIcon className="w-4 h-4 text-[#B8860B]" />
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-[#4A3525]">{c.name}</td>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#7A6351]">{c.slug}</td>
                    <td className="px-5 py-3.5 text-[#5C3D2E]">{c.categoryCount}</td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2 py-0.5 text-xs rounded-full ${c.active ? 'bg-emerald-50 text-emerald-700' : 'bg-neutral-100 text-neutral-600'}`}>
                        {c.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      <button type="button" onClick={() => openModal('collection', c)} className="p-1.5 text-[#5C3D2E] hover:text-[#B8860B]">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button type="button" onClick={() => handleDelete('collection', c)} className="p-1.5 text-[#8C7462] hover:text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FBF7F0] border-b border-[#E6D5B8] text-xs uppercase text-[#7A6351]">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Image</th>
                  <th className="px-5 py-3.5 font-semibold">Category</th>
                  <th className="px-5 py-3.5 font-semibold">Collection</th>
                  <th className="px-5 py-3.5 font-semibold">Products</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E4D0]">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-[#FBF7F0]/50">
                    <td className="px-5 py-3">
                      <div className="w-10 h-10 rounded-lg bg-[#F7EFE0] border border-[#E6D5B8] overflow-hidden flex items-center justify-center">
                        {cat.imageUrl ? (
                          <img src={resolveImageUrl(cat.imageUrl)} alt={cat.name} className="w-full h-full object-cover" />
                        ) : (
                          <ImageIcon className="w-4 h-4 text-[#B8860B]" />
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-[#4A3525]">{cat.name}</td>
                    <td className="px-5 py-3.5 text-[#B8860B] font-medium">{cat.collectionName || '—'}</td>
                    <td className="px-5 py-3.5 text-[#5C3D2E]">{cat.productCount || 0}</td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      <button type="button" onClick={() => openModal('category', cat)} className="p-1.5 text-[#5C3D2E] hover:text-[#B8860B]">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button type="button" onClick={() => handleDelete('category', cat)} className="p-1.5 text-[#8C7462] hover:text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal */}
      {modal.open && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E6D5B8] rounded-xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#4A3525] capitalize">
                {modal.editing ? `Edit ${modal.type}` : `New ${modal.type}`}
              </h2>
              <button type="button" onClick={() => setModal({ open: false, type: '', editing: null })}>
                <X className="w-5 h-5 text-[#7A6351]" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {modal.type === 'category' && (
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#5C3D2E] mb-1">
                    Collection
                  </label>
                  <select
                    value={form.collectionId || ''}
                    onChange={(e) => setForm({ ...form, collectionId: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#E6D5B8] rounded-lg bg-white"
                  >
                    <option value="">None</option>
                    {collections.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase text-[#5C3D2E] mb-1">
                  Name *
                </label>
                <input
                  required
                  value={form.name || ''}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#E6D5B8] rounded-lg focus:outline-none focus:border-[#B8860B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[#5C3D2E] mb-1">
                  Description
                </label>
                <textarea
                  rows="2"
                  value={form.description || ''}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#E6D5B8] rounded-lg focus:outline-none focus:border-[#B8860B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[#5C3D2E] mb-1">
                  Image URL (or upload file below)
                </label>
                <input
                  type="text"
                  value={form.imageUrl || ''}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  placeholder="https://... or upload an image file"
                  className="w-full px-3 py-2 text-sm border border-[#E6D5B8] rounded-lg focus:outline-none focus:border-[#B8860B]"
                />
              </div>

              <div>
                <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-[#FBF7F0] border border-dashed border-[#B8860B]/60 rounded-lg cursor-pointer hover:bg-[#F7EFE0] text-[#4A3525]">
                  <Upload className="w-4 h-4 text-[#B8860B]" />
                  {imageFile ? imageFile.name : 'Upload Image File'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModal({ open: false, type: '', editing: null })}
                  className="px-4 py-2 text-sm font-medium border border-[#E6D5B8] rounded-lg text-[#5C3D2E]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-sm font-semibold bg-[#5C3D2E] text-white rounded-lg hover:bg-[#4A3525]"
                >
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
