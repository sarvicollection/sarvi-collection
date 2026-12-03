import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, Store, MapPin, Phone } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { resolveImageUrl } from '../../api/axiosClient';
import EmptyState from '../../components/EmptyState';

export default function CartPage() {
  const { items, updateQuantity, removeFromCart, subtotal, totalItems } = useCart();

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <EmptyState
          title="Your shopping bag is empty"
          description="Explore our latest menswear, shirts, trousers, and accessories."
          actionLabel="Continue Shopping"
          actionTo="/products"
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between pb-6 border-b border-neutral-200">
        <h1 className="text-2xl font-bold tracking-tight text-neutral-950 flex items-center gap-2.5">
          <ShoppingBag className="w-6 h-6" /> Shopping Bag ({totalItems})
        </h1>
        <Link to="/products" className="text-sm font-medium text-neutral-600 hover:text-neutral-950">
          Continue Shopping
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 divide-y divide-neutral-200">
          {items.map((item) => (
            <div key={item.key} className="py-6 flex gap-4 sm:gap-6">
              <Link
                to={`/product/${item.productId}`}
                className="w-24 sm:w-28 aspect-[3/4] rounded-lg overflow-hidden bg-neutral-100 shrink-0"
              >
                {item.imageUrl ? (
                  <img
                    src={resolveImageUrl(item.imageUrl)}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-neutral-400">
                    No Image
                  </div>
                )}
              </Link>

              <div className="flex-1 flex flex-col justify-between">
                <div className="flex justify-between gap-4">
                  <div>
                    {item.brand && (
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                        {item.brand}
                      </p>
                    )}
                    <Link
                      to={`/product/${item.productId}`}
                      className="text-sm sm:text-base font-semibold text-neutral-950 hover:underline"
                    >
                      {item.name}
                    </Link>
                    <div className="mt-1 flex flex-wrap gap-3 text-xs text-neutral-500">
                      {item.size && <span>Size: {item.size}</span>}
                      {item.colour && <span>Colour: {item.colour}</span>}
                    </div>
                  </div>
                  <p className="text-sm sm:text-base font-semibold text-neutral-950">
                    ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div className="inline-flex items-center border border-neutral-200 rounded-md">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, item.quantity - 1)}
                      className="p-1.5 text-neutral-700 hover:bg-neutral-50"
                      aria-label="Decrease"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-xs font-semibold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, item.quantity + 1)}
                      className="p-1.5 text-neutral-700 hover:bg-neutral-50"
                      aria-label="Increase"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.key)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:col-span-4">
          <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-neutral-950">Order Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Order Mode</span>
                <span className="font-medium text-[#70452B]">In-Store Only</span>
              </div>
            </div>
            <div className="pt-4 border-t border-neutral-200 flex justify-between text-base font-bold text-neutral-950">
              <span>Total</span>
              <span>₹{subtotal.toLocaleString('en-IN')}</span>
            </div>

            <div className="rounded-lg bg-amber-50 border border-amber-200 p-4 space-y-2 text-xs text-[#4A3525]">
              <div className="flex items-center gap-2 font-bold text-sm text-[#70452B]">
                <Store className="w-4 h-4 shrink-0" />
                <span>Online Order Not Available</span>
              </div>
              <p className="leading-relaxed text-[#5C402D]">
                Online ordering is currently unavailable. Please visit your nearest{' '}
                <span className="font-semibold text-[#382418]">SARVI Collection</span> store to buy
                this product.
              </p>
              <div className="pt-1 space-y-1 text-[11px] text-[#5C402D]">
                <p className="flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#70452B]" />
                  <span>Main Road, Malumachapatti To Chettipalayam</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 shrink-0 text-[#70452B]" />
                  <span>+91 95782 31322</span>
                </p>
              </div>
            </div>

            <Link
              to="/products"
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-[#70452B] text-[#FFFCF8] text-sm font-semibold rounded-md hover:bg-[#5A3621] transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

