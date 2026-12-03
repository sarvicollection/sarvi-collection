import { Link } from 'react-router-dom';
import { Store, MapPin, Phone, ArrowLeft } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export default function CheckoutPage() {
  const { items, subtotal } = useCart();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-[#FFFCF8] border border-[#DCC9B2] rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 text-[#70452B] flex items-center justify-center shrink-0">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#382418]">
              Online Order Not Available
            </h1>
            <p className="mt-1.5 text-sm text-[#5C402D] leading-relaxed">
              Online ordering is currently unavailable. Please visit and buy the product at your
              nearest <span className="font-semibold text-[#382418]">SARVI Collection</span> store.
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-[#F5EFE6] border border-[#DCC9B2] p-4 space-y-2 text-sm text-[#4A3525]">
          <p className="text-xs font-bold uppercase tracking-wider text-[#70452B]">
            Store Location &amp; Contact
          </p>
          <p className="flex items-start gap-2">
            <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#70452B]" />
            <span>Main Road, Malumachapatti To Chettipalayam</span>
          </p>
          <p className="flex items-center gap-2">
            <Phone className="w-4 h-4 shrink-0 text-[#70452B]" />
            <span>+91 95782 31322</span>
          </p>
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#E9DDCE] pt-5 space-y-3">
            <h2 className="text-sm font-semibold text-[#382418]">
              Saved Bag Items ({items.length})
            </h2>
            <div className="divide-y divide-[#E9DDCE] text-sm">
              {items.map((item) => (
                <div key={item.key} className="py-2.5 flex justify-between gap-4">
                  <div>
                    <p className="font-medium text-[#382418]">{item.name}</p>
                    <p className="text-xs text-[#7A5E48]">
                      Qty {item.quantity}
                      {item.size ? ` · ${item.size}` : ''}
                      {item.colour ? ` · ${item.colour}` : ''}
                    </p>
                  </div>
                  <span className="font-semibold text-[#382418]">
                    ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-[#E9DDCE] flex justify-between text-base font-bold text-[#382418]">
              <span>Estimated Total</span>
              <span>₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            to="/cart"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#FFFCF8] border border-[#DCC9B2] text-[#382418] rounded-lg hover:bg-[#F5EFE6]"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Shopping Bag
          </Link>
          <Link
            to="/products"
            className="inline-flex items-center px-5 py-2.5 text-sm font-semibold bg-[#70452B] text-[#FFFCF8] rounded-lg hover:bg-[#5A3621]"
          >
            Browse Products
          </Link>
        </div>
      </div>
    </div>
  );
}

