import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { storeApi } from '../../api/storeApi';
import { useToast } from '../../context/ToastContext';
import EmptyState from '../../components/EmptyState';

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    shippingAddress: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    paymentMethod: 'COD',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        items: items.map((i) => ({
          productId: i.productId,
          size: i.size,
          colour: i.colour,
          quantity: i.quantity,
        })),
      };
      const order = await storeApi.placeOrder(payload);
      setConfirmedOrder(order);
      clearCart();
      showToast('Order placed successfully!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not place order. Please check stock.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-neutral-950">Order Confirmed</h1>
        <p className="mt-2 text-sm text-neutral-600">
          Thank you, {confirmedOrder.customerName}. Your order{' '}
          <span className="font-semibold text-neutral-950">{confirmedOrder.orderNumber}</span> has
          been placed.
        </p>

        <div className="mt-8 bg-neutral-50 border border-neutral-200 rounded-xl p-6 text-left space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-neutral-500">Order Number</span>
            <span className="font-semibold">{confirmedOrder.orderNumber}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-500">Payment Method</span>
            <span className="font-medium">{confirmedOrder.paymentMethod}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-500">Total Amount</span>
            <span className="font-bold">₹{confirmedOrder.totalAmount.toLocaleString('en-IN')}</span>
          </div>
        </div>

        <Link
          to="/products"
          className="mt-8 inline-flex items-center px-6 py-3 bg-neutral-950 text-white text-sm font-semibold rounded-md hover:bg-neutral-800"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          title="Your bag is empty"
          description="Add items to your shopping bag before checking out."
          actionLabel="Browse Products"
          actionTo="/products"
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold tracking-tight text-neutral-950 pb-6 border-b border-neutral-200">
        Guest Checkout
      </h1>

      <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                Full Name *
              </label>
              <input
                required
                name="customerName"
                value={form.customerName}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-neutral-950"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                Email Address *
              </label>
              <input
                required
                type="email"
                name="customerEmail"
                value={form.customerEmail}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-neutral-950"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                Phone Number *
              </label>
              <input
                required
                name="customerPhone"
                value={form.customerPhone}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-neutral-950"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                Shipping Address *
              </label>
              <input
                required
                name="shippingAddress"
                value={form.shippingAddress}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-neutral-950"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                City *
              </label>
              <input
                required
                name="city"
                value={form.city}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-neutral-950"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                State
              </label>
              <input
                name="state"
                value={form.state}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-neutral-950"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                Postal Code *
              </label>
              <input
                required
                name="postalCode"
                value={form.postalCode}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-neutral-950"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                Payment Method
              </label>
              <select
                name="paymentMethod"
                value={form.paymentMethod}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md bg-white focus:outline-none focus:border-neutral-950"
              >
                <option value="COD">Cash on Delivery (COD)</option>
                <option value="UPI">UPI / Online Transfer</option>
                <option value="CARD">Debit / Credit Card</option>
              </select>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-5">
          <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-neutral-950">Order Summary</h2>
            <div className="divide-y divide-neutral-200 max-h-72 overflow-y-auto">
              {items.map((item) => (
                <div key={item.key} className="py-3 flex justify-between text-sm gap-4">
                  <div>
                    <p className="font-medium text-neutral-900">{item.name}</p>
                    <p className="text-xs text-neutral-500">
                      Qty {item.quantity}
                      {item.size ? ` · ${item.size}` : ''}
                      {item.colour ? ` · ${item.colour}` : ''}
                    </p>
                  </div>
                  <span className="font-semibold text-neutral-900">
                    ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-neutral-200 flex justify-between text-base font-bold text-neutral-950">
              <span>Total</span>
              <span>₹{subtotal.toLocaleString('en-IN')}</span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-neutral-950 text-white text-sm font-semibold rounded-md hover:bg-neutral-800 disabled:bg-neutral-400 transition-colors"
            >
              <Lock className="w-4 h-4" />
              {submitting ? 'Placing Order...' : 'Place Order'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

