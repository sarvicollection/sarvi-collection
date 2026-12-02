import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Save, Printer, Download, Upload, Shield, ExternalLink, Trash2, Lock } from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { resolveImageUrl } from '../../api/axiosClient';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import InvoicePrintable from '../../components/InvoicePrintable';

const SAMPLE_BILL = {
  billNumber: 'INV-SAMPLE',
  customerName: 'Sample Customer',
  paymentMethod: 'CASH',
  subtotal: 1998,
  discountAmount: 100,
  gstPercent: 5,
  gstAmount: 94.9,
  grandTotal: 1992.9,
  items: [
    { productName: 'Oversized Cotton Tee', size: 'L', colour: 'Cream', quantity: 1, lineTotal: 799 },
    { productName: 'Cargo Fit Pants', size: '32', colour: 'Olive', quantity: 1, lineTotal: 1199 },
  ],
};

export default function AdminSettingsPage() {
  const { admin } = useAuth();
  const { showToast } = useToast();

  const [settings, setSettings] = useState({
    shopName: 'SARVI COLLECTION',
    shopAddress: '',
    mobileNumber: '',
    invoiceFooter: '',
    paperSize: '80mm',
    billWidth: '80mm',
    fontSize: 12,
    heroImageUrl: '',
    promoImageUrl: '',
  });
  const [savingSettings, setSavingSettings] = useState(false);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [savingPw, setSavingPw] = useState(false);

  const [pinForm, setPinForm] = useState({ currentPin: '', newPin: '' });
  const [savingPin, setSavingPin] = useState(false);

  useEffect(() => {
    adminApi
      .getSettings()
      .then((s) => {
        if (s) setSettings(s);
      })
      .catch(() => {});
  }, []);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const updated = await adminApi.updateSettings(settings);
      setSettings(updated);
      showToast('Shop & print settings saved');
    } catch {
      showToast('Failed to save settings', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setSavingPw(true);
    try {
      await adminApi.changePassword(pwForm);
      setPwForm({ currentPassword: '', newPassword: '' });
      showToast('Admin password updated');
    } catch (err) {
      showToast(err.response?.data?.message || 'Password change failed', 'error');
    } finally {
      setSavingPw(false);
    }
  };

  const handlePinChange = async (e) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(pinForm.newPin)) {
      showToast('New PIN must be exactly 4 digits', 'error');
      return;
    }
    setSavingPin(true);
    try {
      await adminApi.updatePrivacyPin(pinForm);
      setPinForm({ currentPin: '', newPin: '' });
      showToast('Privacy PIN updated');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update PIN', 'error');
    } finally {
      setSavingPin(false);
    }
  };

  const handleDownloadBackup = async () => {
    try {
      const data = await adminApi.exportBackup();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sarvi-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Backup downloaded');
    } catch {
      showToast('Failed to export backup', 'error');
    }
  };

  const handleRestoreBackup = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      const res = await adminApi.restoreBackup(json);
      showToast(
        `Backup restored (${res?.restoredCollections ?? 0} collections, ${res?.restoredCategories ?? 0} categories, ${res?.restoredProducts ?? 0} products)`
      );
    } catch (err) {
      showToast(err.response?.data?.message || 'Invalid backup file or restore failed', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleBannerUpload = async (type, file) => {
    if (!file) return;
    try {
      const updated = await adminApi.uploadBannerImage(type, file);
      setSettings(updated);
      showToast(`${type === 'hero' ? 'Hero' : 'Promotional'} banner image uploaded`);
    } catch {
      showToast('Failed to upload banner image', 'error');
    }
  };

  const handleBannerDelete = async (type) => {
    try {
      const updated = await adminApi.deleteBannerImage(type);
      setSettings(updated);
      showToast(`${type === 'hero' ? 'Hero' : 'Promotional'} banner image deleted`);
    } catch {
      showToast('Failed to delete banner image', 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A3525]">Settings</h1>
        <p className="mt-1 text-sm text-[#7A6351]">
          Configure shop details, invoice print layout, admin security, and database backups.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Shop Details, Print Layout & Admin Account */}
        <div className="lg:col-span-7 space-y-6">
          <form onSubmit={handleSaveSettings} className="space-y-6">
          <div className="bg-white border border-[#E6D5B8] rounded-xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-[#4A3525]">Shop Details</h2>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#5C3D2E] mb-1">
                Shop Name
              </label>
              <input
                value={settings.shopName || ''}
                onChange={(e) => setSettings({ ...settings, shopName: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-[#E6D5B8] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#5C3D2E] mb-1">
                Shop Address
              </label>
              <textarea
                rows="2"
                value={settings.shopAddress || ''}
                onChange={(e) => setSettings({ ...settings, shopAddress: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-[#E6D5B8] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#5C3D2E] mb-1">
                Mobile Number
              </label>
              <input
                value={settings.mobileNumber || ''}
                onChange={(e) => setSettings({ ...settings, mobileNumber: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-[#E6D5B8] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#5C3D2E] mb-1">
                Invoice Footer
              </label>
              <textarea
                rows="2"
                value={settings.invoiceFooter || ''}
                onChange={(e) => setSettings({ ...settings, invoiceFooter: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-[#E6D5B8] rounded-lg"
              />
            </div>
          </div>

          <div className="bg-white border border-[#E6D5B8] rounded-xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-[#4A3525]">Bill Print Layout</h2>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#5C3D2E] mb-1">
                  Paper Size
                </label>
                <select
                  value={settings.paperSize || '80mm'}
                  onChange={(e) => setSettings({ ...settings, paperSize: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#E6D5B8] rounded-lg bg-white"
                >
                  <option value="80mm">Thermal 80mm</option>
                  <option value="58mm">Thermal 58mm</option>
                  <option value="A4">A4</option>
                  <option value="A5">A5</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#5C3D2E] mb-1">
                  Bill Width
                </label>
                <input
                  value={settings.billWidth || '80mm'}
                  onChange={(e) => setSettings({ ...settings, billWidth: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#E6D5B8] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#5C3D2E] mb-1">
                  Font Size (px)
                </label>
                <input
                  type="number"
                  min="9"
                  max="18"
                  value={settings.fontSize || 12}
                  onChange={(e) => setSettings({ ...settings, fontSize: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm border border-[#E6D5B8] rounded-lg"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#5C3D2E] text-white text-sm font-semibold rounded-lg hover:bg-[#4A3525]"
            >
              <Save className="w-4 h-4" />
              {savingSettings ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
          </form>

          {/* Admin Account */}
          <div className="bg-white border border-[#E6D5B8] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#4A3525] flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#B8860B]" /> Admin Account
              </h2>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B8860B] hover:underline"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Switch to Guest Mode
              </Link>
            </div>
            <p className="text-xs text-[#7A6351]">
              Logged in as <span className="font-semibold text-[#4A3525]">{admin?.username}</span> ({admin?.role})
            </p>

            <form onSubmit={handlePasswordChange} className="space-y-3 pt-2">
              <input
                required
                type="password"
                placeholder="Current Password"
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-[#E6D5B8] rounded-lg"
              />
              <input
                required
                type="password"
                placeholder="New Password (min 6 chars)"
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-[#E6D5B8] rounded-lg"
              />
              <button
                type="submit"
                disabled={savingPw}
                className="px-4 py-2 text-sm font-semibold bg-[#5C3D2E] text-white rounded-lg hover:bg-[#4A3525]"
              >
                {savingPw ? 'Updating...' : 'Change Password'}
              </button>
            </form>

            <div className="border-t border-[#F0E4D0] pt-4 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#5C3D2E] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#B8860B]" /> Privacy PIN (Profit &amp; Purchase Cost)
              </h3>
              <p className="text-xs text-[#7A6351]">
                4-digit PIN required to reveal Estimated Gross Profit and Purchase Cost (default: 1234).
              </p>
              <form onSubmit={handlePinChange} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  required
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="Current PIN"
                  value={pinForm.currentPin}
                  onChange={(e) =>
                    setPinForm({ ...pinForm, currentPin: e.target.value.replace(/\D/g, '').slice(0, 4) })
                  }
                  className="px-3.5 py-2 text-sm font-mono border border-[#E6D5B8] rounded-lg"
                />
                <input
                  required
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="New 4-Digit PIN"
                  value={pinForm.newPin}
                  onChange={(e) =>
                    setPinForm({ ...pinForm, newPin: e.target.value.replace(/\D/g, '').slice(0, 4) })
                  }
                  className="px-3.5 py-2 text-sm font-mono border border-[#E6D5B8] rounded-lg"
                />
                <button
                  type="submit"
                  disabled={savingPin}
                  className="px-4 py-2 text-sm font-semibold bg-[#B8860B] text-white rounded-lg hover:bg-[#9E7309] disabled:bg-neutral-400"
                >
                  {savingPin ? 'Updating...' : 'Update PIN'}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Right Column: Live Print Preview, Banners & Backup */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E6D5B8] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#4A3525]">Live Print Preview</h2>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#B8860B] text-white rounded-lg hover:bg-[#9E7309]"
              >
                <Printer className="w-3.5 h-3.5" /> Print Sample
              </button>
            </div>
            <div className="bg-[#FBF7F0] p-4 rounded-lg border border-[#E6D5B8]">
              <InvoicePrintable bill={SAMPLE_BILL} settings={settings} />
            </div>
          </div>

          {/* Homepage Banner Images */}
          <div className="bg-white border border-[#E6D5B8] rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-bold text-[#4A3525]">Homepage Banner Images</h2>
            <p className="text-xs text-[#7A6351]">
              Upload or link dynamic images for the Guest Homepage Hero Lookbook &amp; Promo Banner.
            </p>

            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase text-[#5C3D2E]">
                Hero Lookbook Image
              </label>
              {settings.heroImageUrl && (
                <img
                  src={resolveImageUrl(settings.heroImageUrl)}
                  alt="Hero Preview"
                  className="w-full h-32 object-cover rounded-lg border border-[#E6D5B8]"
                />
              )}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={settings.heroImageUrl || ''}
                  onChange={(e) => setSettings({ ...settings, heroImageUrl: e.target.value })}
                  placeholder="Image URL or upload file"
                  className="flex-1 px-3 py-1.5 text-xs border border-[#E6D5B8] rounded-lg"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#F7EFE0] border border-[#D4AF37]/50 text-[#4A3525] rounded-lg cursor-pointer hover:bg-[#EFE2C8]">
                  <Upload className="w-3.5 h-3.5" /> Upload
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleBannerUpload('hero', e.target.files?.[0])}
                    className="hidden"
                  />
                </label>
                {settings.heroImageUrl && (
                  <button
                    type="button"
                    onClick={() => handleBannerDelete('hero')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100"
                    title="Delete Hero Image"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#F0E4D0]">
              <label className="block text-xs font-semibold uppercase text-[#5C3D2E]">
                Promotional Banner Image
              </label>
              {settings.promoImageUrl && (
                <img
                  src={resolveImageUrl(settings.promoImageUrl)}
                  alt="Promo Preview"
                  className="w-full h-32 object-cover rounded-lg border border-[#E6D5B8]"
                />
              )}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={settings.promoImageUrl || ''}
                  onChange={(e) => setSettings({ ...settings, promoImageUrl: e.target.value })}
                  placeholder="Image URL or upload file"
                  className="flex-1 px-3 py-1.5 text-xs border border-[#E6D5B8] rounded-lg"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#F7EFE0] border border-[#D4AF37]/50 text-[#4A3525] rounded-lg cursor-pointer hover:bg-[#EFE2C8]">
                  <Upload className="w-3.5 h-3.5" /> Upload
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleBannerUpload('promo', e.target.files?.[0])}
                    className="hidden"
                  />
                </label>
                {settings.promoImageUrl && (
                  <button
                    type="button"
                    onClick={() => handleBannerDelete('promo')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100"
                    title="Delete Promo Image"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#E6D5B8] rounded-xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-[#4A3525]">Database Backup &amp; Restore</h2>
            <p className="text-xs text-[#7A6351]">
              Export your collections, categories, products, bills, orders, and shop settings as a JSON backup.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[#B8860B] text-white rounded-lg hover:bg-[#9E7309]"
              >
                <Download className="w-4 h-4" /> Download Backup
              </button>

              <label className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#FBF7F0] border border-[#E6D5B8] text-[#4A3525] rounded-lg cursor-pointer hover:border-[#B8860B]">
                <Upload className="w-4 h-4 text-[#B8860B]" /> Restore Backup
                <input type="file" accept="application/json" onChange={handleRestoreBackup} className="hidden" />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

