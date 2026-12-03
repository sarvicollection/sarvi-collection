import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Barcode, Search, Plus, Minus, Trash2, Printer, CheckCircle2, X, ArrowLeft } from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { useToast } from '../../context/ToastContext';
import InvoicePrintable from '../../components/InvoicePrintable';

function getProductDiscountPerUnit(product, unitPrice = product?.price ?? 0) {
  if (!product || product.discountPrice == null || product.discountPrice <= 0) {
    return 0;
  }
  return Math.min(Math.max(0, unitPrice), product.discountPrice);
}

export default function AdminBillingPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const { showToast } = useToast();

  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState(null);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const [editingBillNumber, setEditingBillNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [billItems, setBillItems] = useState([]);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [gstPercent, setGstPercent] = useState(5);
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [saving, setSaving] = useState(false);

  const [savedBill, setSavedBill] = useState(null);

  useEffect(() => {
    const requests = [adminApi.getProducts(), adminApi.getSettings()];
    if (editId) {
      requests.push(adminApi.getBillById(editId));
    }

    Promise.all(requests)
      .then(([prods, setts, existingBill]) => {
        const catalog = prods || [];
        setProducts(catalog);
        setSettings(setts);

        if (existingBill) {
          setEditingBillNumber(existingBill.billNumber || '');
          setCustomerName(
            existingBill.customerName === 'Walk-in Customer' ? '' : existingBill.customerName || ''
          );
          setCustomerPhone(existingBill.customerPhone || '');
          const mappedItems = (existingBill.items || []).map((item) => {
            const size = item.size || '';
            const colour = item.colour || '';
            const prod = catalog.find((p) => p.id === item.productId);
            let currentStock = 0;
            if (prod) {
              if (prod.variants?.length > 0) {
                const variant = prod.variants.find(
                  (v) =>
                    (v.size || '').trim().toLowerCase() === size.trim().toLowerCase() &&
                    (v.colour || '').trim().toLowerCase() === colour.trim().toLowerCase()
                );
                currentStock = variant?.stockQuantity ?? 0;
              } else {
                currentStock = prod.stockQuantity ?? 0;
              }
            }
            const unitPrice = prod ? prod.price : item.unitPrice;
            const discountPerUnit = getProductDiscountPerUnit(prod, unitPrice);
            return {
              key: `${item.productId}__${size}__${colour}`,
              productId: item.productId,
              productName: item.productName,
              barcode: item.barcode,
              size,
              colour,
              unitPrice,
              discountPerUnit,
              quantity: item.quantity,
              maxStock: currentStock + item.quantity,
            };
          });
          const loadedProductDiscount = mappedItems.reduce(
            (sum, i) => sum + i.discountPerUnit * i.quantity,
            0
          );
          setDiscountAmount(Math.max(0, (existingBill.discountAmount ?? 0) - loadedProductDiscount));
          setGstPercent(existingBill.gstPercent ?? 5);
          setPaymentMethod(existingBill.paymentMethod || 'CASH');
          setBillItems(mappedItems);
        } else {
          setEditingBillNumber('');
        }
      })
      .catch(() => showToast('Failed to load billing data', 'error'));
  }, [editId]);

  const addProductToBill = (product, variant = null) => {
    const size = variant?.size || product.availableSizes?.[0] || '';
    const colour = variant?.colour || product.availableColours?.[0] || '';
    const unitPrice = product.price;
    const discountPerUnit = getProductDiscountPerUnit(product, unitPrice);
    const maxStock = variant ? variant.stockQuantity ?? 0 : product.stockQuantity ?? 0;

    if (maxStock <= 0) {
      showToast(`${product.name} is out of stock`, 'error');
      return;
    }

    const key = `${product.id}__${size}__${colour}`;
    setBillItems((prev) => {
      const idx = prev.findIndex((i) => i.key === key);
      if (idx > -1) {
        if (prev[idx].quantity >= maxStock) {
          showToast('Maximum available stock reached', 'error');
          return prev;
        }
        const updated = [...prev];
        updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + 1 };
        return updated;
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          productName: product.name,
          barcode: product.barcode,
          size,
          colour,
          unitPrice,
          discountPerUnit,
          quantity: 1,
          maxStock,
        },
      ];
    });
  };

  const handleBarcodeSubmit = async (e) => {
    e.preventDefault();
    const code = barcodeInput.trim();
    if (!code) return;
    try {
      const product = await adminApi.getProductByBarcode(code);
      addProductToBill(product);
      setBarcodeInput('');
      showToast(`Added ${product.name}`);
    } catch {
      showToast(`No product found for barcode "${code}"`, 'error');
    }
  };

  const updateQty = (key, qty) => {
    if (qty <= 0) {
      setBillItems((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    setBillItems((prev) =>
      prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(i.maxStock, qty) } : i))
    );
  };

  const subtotal = billItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const productDiscountTotal = billItems.reduce(
    (sum, i) => sum + (i.discountPerUnit || 0) * i.quantity,
    0
  );
  const extraDiscount = Math.max(0, Number(discountAmount || 0));
  const safeDiscount = Math.max(0, Math.min(subtotal, productDiscountTotal + extraDiscount));
  const taxable = subtotal - safeDiscount;
  const gstAmount = taxable * (Number(gstPercent || 0) / 100);
  const grandTotal = taxable + gstAmount;

  const handleSaveBill = async (andPrint = false) => {
    if (billItems.length === 0) {
      showToast('Add at least one product to the bill', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        customerName: customerName || 'Walk-in Customer',
        customerPhone: customerPhone || null,
        discountAmount: extraDiscount,
        gstPercent: Number(gstPercent || 0),
        paymentMethod,
        items: billItems.map((i) => ({
          productId: i.productId,
          size: i.size,
          colour: i.colour,
          quantity: i.quantity,
        })),
      };
      const bill = editId
        ? await adminApi.updateBill(editId, payload)
        : await adminApi.createBill(payload);
      setSavedBill(bill);
      setBillItems([]);
      setCustomerName('');
      setCustomerPhone('');
      setDiscountAmount(0);
      setEditingBillNumber('');
      if (editId) {
        setSearchParams({});
      }
      showToast(editId ? `Bill ${bill.billNumber} updated!` : `Bill ${bill.billNumber} saved!`);
      // Refresh product stock in catalog
      adminApi.getProducts().then((p) => setProducts(p || [])).catch(() => {});

      if (andPrint) {
        setTimeout(() => window.print(), 300);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save bill', 'error');
    } finally {
      setSaving(false);
    }
  };

  const filteredProducts = products.filter((p) => {
    if (!searchInput.trim()) return true;
    const q = searchInput.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      (p.barcode && p.barcode.toLowerCase().includes(q)) ||
      (p.brand && p.brand.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#4A3525]">
            {editId ? `Edit Invoice ${editingBillNumber}` : 'POS Billing'}
          </h1>
          <p className="mt-1 text-sm text-[#7A6351]">
            {editId
              ? 'Update items, quantities, discount, GST, or customer details. Stock adjusts automatically.'
              : 'Scan barcodes or search products to generate retail invoices and update stock automatically.'}
          </p>
        </div>
        {editId && (
          <button
            type="button"
            onClick={() => navigate('/admin/sales')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium border border-[#E6D5B8] bg-white text-[#5C3D2E] rounded-lg hover:bg-[#FBF7F0]"
          >
            <ArrowLeft className="w-4 h-4" /> Cancel Edit
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Barcode & Product Search */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white border border-[#E6D5B8] rounded-xl p-4 space-y-3">
            <form onSubmit={handleBarcodeSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <Barcode className="w-4 h-4 text-[#B8860B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={barcodeInput}
                  onChange={(e) => setBarcodeInput(e.target.value)}
                  placeholder="Scan or enter barcode & press Enter..."
                  className="w-full pl-9 pr-3 py-2 text-sm font-mono border border-[#E6D5B8] rounded-lg focus:outline-none focus:border-[#B8860B]"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium bg-[#B8860B] text-white rounded-lg hover:bg-[#9E7309]"
              >
                Add
              </button>
            </form>

            <div className="relative">
              <Search className="w-4 h-4 text-[#8C7462] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search products by name or brand..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-[#E6D5B8] rounded-lg focus:outline-none focus:border-[#B8860B]"
              />
            </div>
          </div>

          <div className="bg-white border border-[#E6D5B8] rounded-xl overflow-hidden max-h-[540px] overflow-y-auto divide-y divide-[#F0E4D0]">
            {filteredProducts.length === 0 ? (
              <div className="p-6 text-center text-sm text-[#8C7462]">No matching products</div>
            ) : (
              filteredProducts.map((p) => {
                const discountPerUnit = getProductDiscountPerUnit(p);
                const hasOffer = discountPerUnit > 0;
                const offerPrice = Math.max(0, (p.price ?? 0) - discountPerUnit);
                return (
                  <div key={p.id} className="p-3.5 flex items-center justify-between gap-3 hover:bg-[#FBF7F0]/60">
                    <div>
                      <p className="text-sm font-semibold text-[#4A3525]">{p.name}</p>
                      <p className="text-xs text-[#7A6351]">
                        ₹{(p.price ?? 0).toLocaleString('en-IN')}
                        {hasOffer
                          ? ` (Offer ₹${offerPrice.toLocaleString('en-IN')} · -₹${discountPerUnit.toLocaleString('en-IN')} off)`
                          : ''}
                        {' '}· Stock: {p.stockQuantity ?? 0}
                        {p.barcode ? ` · ${p.barcode}` : ''}
                      </p>
                      {p.variants?.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {p.variants.map((v) => (
                            <button
                              key={v.id}
                              type="button"
                              disabled={(v.stockQuantity ?? 0) <= 0}
                              onClick={() => addProductToBill(p, v)}
                              className="px-2 py-0.5 text-[11px] font-medium rounded border border-[#E6D5B8] bg-[#FBF7F0] hover:border-[#B8860B] disabled:opacity-40"
                            >
                              {v.size} / {v.colour} ({v.stockQuantity})
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {(!p.variants || p.variants.length === 0) && (
                      <button
                        type="button"
                        disabled={(p.stockQuantity ?? 0) <= 0}
                        onClick={() => addProductToBill(p)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#5C3D2E] text-white rounded-lg hover:bg-[#4A3525] disabled:bg-neutral-300"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Current Bill */}
        <div className="lg:col-span-6">
          <div className="bg-white border border-[#E6D5B8] rounded-xl p-5 space-y-4">
            <h2 className="text-base font-bold text-[#4A3525]">Current Invoice</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Customer Name (optional)"
                className="px-3 py-2 text-sm border border-[#E6D5B8] rounded-lg focus:outline-none focus:border-[#B8860B]"
              />
              <input
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Mobile Number (optional)"
                className="px-3 py-2 text-sm border border-[#E6D5B8] rounded-lg focus:outline-none focus:border-[#B8860B]"
              />
            </div>

            <div className="border border-[#E6D5B8] rounded-lg overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FBF7F0] border-b border-[#E6D5B8] text-[#7A6351] uppercase">
                  <tr>
                    <th className="px-3 py-2.5">Item</th>
                    <th className="px-3 py-2.5 text-center">Qty</th>
                    <th className="px-3 py-2.5 text-right">Total</th>
                    <th className="px-2 py-2.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0E4D0]">
                  {billItems.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="px-4 py-6 text-center text-[#8C7462]">
                        No items added yet.
                      </td>
                    </tr>
                  ) : (
                    billItems.map((item) => (
                      <tr key={item.key}>
                        <td className="px-3 py-2.5">
                          <p className="font-semibold text-[#4A3525]">{item.productName}</p>
                          <p className="text-[11px] text-[#8C7462]">
                            ₹{item.unitPrice}
                            {item.discountPerUnit > 0 ? ` (-₹${item.discountPerUnit} off)` : ''}
                            {[item.size, item.colour].filter(Boolean).length > 0
                              ? ` · ${[item.size, item.colour].filter(Boolean).join(' · ')}`
                              : ''}
                          </p>
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="inline-flex items-center border border-[#E6D5B8] rounded">
                            <button type="button" onClick={() => updateQty(item.key, item.quantity - 1)} className="p-1">
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2 font-semibold">{item.quantity}</span>
                            <button type="button" onClick={() => updateQty(item.key, item.quantity + 1)} className="p-1">
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-right font-semibold text-[#4A3525]">
                          ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                        </td>
                        <td className="px-2 py-2.5 text-right">
                          <button type="button" onClick={() => updateQty(item.key, 0)} className="text-red-600">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Discount, GST, Payment */}
            <div className="grid grid-cols-3 gap-3 text-sm">
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#7A6351] mb-1">
                  Extra Discount (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  value={discountAmount}
                  onChange={(e) => setDiscountAmount(e.target.value)}
                  className="w-full px-3 py-1.5 border border-[#E6D5B8] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#7A6351] mb-1">
                  GST (%)
                </label>
                <select
                  value={gstPercent}
                  onChange={(e) => setGstPercent(Number(e.target.value))}
                  className="w-full px-3 py-1.5 border border-[#E6D5B8] rounded-lg bg-white"
                >
                  <option value={0}>0% (No GST)</option>
                  <option value={5}>5% GST</option>
                  <option value={12}>12% GST</option>
                  <option value={18}>18% GST</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#7A6351] mb-1">
                  Payment
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-1.5 border border-[#E6D5B8] rounded-lg bg-white"
                >
                  <option value="CASH">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="CARD">Card</option>
                </select>
              </div>
            </div>

            {/* Totals */}
            <div className="bg-[#FBF7F0] border border-[#E6D5B8] rounded-lg p-4 space-y-1.5 text-sm">
              <div className="flex justify-between text-[#7A6351]">
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#7A6351]">
                <span>Discount</span>
                <span>-₹{safeDiscount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#7A6351]">
                <span>GST ({gstPercent}%)</span>
                <span>₹{gstAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#4A3525] pt-2 border-t border-[#E6D5B8]">
                <span>Grand Total</span>
                <span>₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveBill(false)}
                className="py-2.5 px-4 bg-[#5C3D2E] text-white text-sm font-semibold rounded-lg hover:bg-[#4A3525] disabled:bg-neutral-400"
              >
                {saving ? 'Saving...' : editId ? 'Update Bill' : 'Save Bill'}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveBill(true)}
                className="inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#B8860B] text-white text-sm font-semibold rounded-lg hover:bg-[#9E7309] disabled:bg-neutral-400"
              >
                <Printer className="w-4 h-4" /> {editId ? 'Update & Print' : 'Save & Print'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Saved Invoice Modal */}
      {savedBill && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E6D5B8] rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                <CheckCircle2 className="w-4 h-4" /> Invoice Saved
              </span>
              <button type="button" onClick={() => setSavedBill(null)}>
                <X className="w-5 h-5 text-[#7A6351]" />
              </button>
            </div>

            <InvoicePrintable bill={savedBill} settings={settings} />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSavedBill(null)}
                className="px-4 py-2 text-sm border border-[#E6D5B8] rounded-lg"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-[#5C3D2E] text-white rounded-lg"
              >
                <Printer className="w-4 h-4" /> Print Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

