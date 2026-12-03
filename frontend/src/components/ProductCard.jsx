import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Eye } from 'lucide-react';
import { resolveImageUrl } from '../api/axiosClient';
import { getFashionImage } from '../utils/fashionImages';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const [hovered, setHovered] = useState(false);

  const rawPrimary =
    product.images?.find((img) => img.primaryImage)?.imageUrl ||
    product.images?.[0]?.imageUrl ||
    '';
  const primaryImage = rawPrimary ? resolveImageUrl(rawPrimary) : '';
  const secondaryImage = product.images?.length > 1 ? resolveImageUrl(product.images[1]?.imageUrl) : null;

  const hasDiscount = product.discountPrice != null && product.discountPrice > 0 && product.discountPrice < product.price;
  const effectivePrice = hasDiscount ? product.price - product.discountPrice : product.price;
  const discountPct = hasDiscount
    ? Math.round((product.discountPrice / product.price) * 100)
    : 0;
  const outOfStock = (product.stockQuantity ?? 0) <= 0;

  const handleQuickAdd = (e) => {
    e.preventDefault();
    if (outOfStock) return;
    const defaultSize = product.availableSizes?.[0] || '';
    const defaultColour = product.availableColours?.[0] || '';
    addToCart(product, {
      size: defaultSize,
      colour: defaultColour,
      quantity: 1,
      maxStock: product.stockQuantity ?? 99,
    });
    showToast(`Added "${product.name}" to your bag`);
  };

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      className="group bg-[#FFFCF8] border border-[#DCC9B2] rounded-xl overflow-hidden flex flex-col justify-between hover:shadow-md transition-all duration-300"
    >
      <Link to={`/product/${product.id}`} className="block">
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#E9DDCE]">
          {primaryImage ? (
            <img
              src={primaryImage}
              alt={product.name}
              className={`h-full w-full object-cover object-center transition-all duration-500 ${
                secondaryImage ? 'group-hover:opacity-0' : 'group-hover:scale-105'
              }`}
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs uppercase tracking-widest text-[#70452B]">
              No Image
            </div>
          )}
          {secondaryImage && hovered && (
            <img
              src={secondaryImage}
              alt={`${product.name} alternate view`}
              className="absolute inset-0 h-full w-full object-cover object-center opacity-0 transition-all duration-500 group-hover:opacity-100 group-hover:scale-105"
              loading="lazy"
              decoding="async"
            />
          )}

          {hasDiscount && !outOfStock && (
            <span className="absolute top-2.5 left-2.5 bg-[#70452B] text-[#FFFCF8] text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
              -{discountPct}%
            </span>
          )}
          {outOfStock && (
            <span className="absolute top-2.5 left-2.5 bg-[#FFFCF8]/95 text-[#382418] text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-[#DCC9B2]">
              Sold Out
            </span>
          )}
        </div>

        <div className="p-4 pb-2 space-y-1.5">
          {product.brand && (
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A67C52]">
              {product.brand}
            </p>
          )}
          <h3 className="text-sm font-semibold text-[#382418] group-hover:text-[#70452B] line-clamp-1">
            {product.name}
          </h3>

          <div className="flex items-center gap-2 text-sm">
            <span className="font-bold text-[#70452B]">
              ₹{effectivePrice.toLocaleString('en-IN')}
            </span>
            {hasDiscount && (
              <span className="text-xs text-[#9C826C] line-through">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
            )}
          </div>

          {product.availableColours?.length > 0 && (
            <p className="text-xs text-[#7A5E48]">
              Colours: {product.availableColours.slice(0, 3).join(', ')}
              {product.availableColours.length > 3 ? ` +${product.availableColours.length - 3}` : ''}
            </p>
          )}
        </div>
      </Link>

      <div className="px-4 pb-4 pt-2 grid grid-cols-2 gap-2">
        <Link
          to={`/product/${product.id}`}
          className="inline-flex items-center justify-center gap-1 py-2 px-2.5 text-xs font-semibold text-[#382418] bg-[#F5EFE6] border border-[#DCC9B2] rounded-lg hover:bg-[#E9DDCE] transition-colors"
        >
          <Eye className="w-3.5 h-3.5" /> View
        </Link>
        <button
          type="button"
          disabled={outOfStock}
          onClick={handleQuickAdd}
          className="inline-flex items-center justify-center gap-1 py-2 px-2.5 text-xs font-semibold bg-[#A67C52] hover:bg-[#70452B] text-[#FFFCF8] rounded-lg disabled:bg-[#DCC9B2] disabled:cursor-not-allowed transition-colors"
        >
          <ShoppingBag className="w-3.5 h-3.5" /> Add
        </button>
      </div>
    </div>
  );
}
