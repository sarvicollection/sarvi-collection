import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, Minus, Plus, ShoppingBag, Check } from 'lucide-react';
import { storeApi } from '../../api/storeApi';
import { resolveImageUrl } from '../../api/axiosClient';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColour, setSelectedColour] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    storeApi
      .getProductById(id)
      .then((data) => {
        setProduct(data);
        setSelectedImage(0);
        setSelectedSize(data.availableSizes?.[0] || '');
        setSelectedColour(data.availableColours?.[0] || '');
        setQuantity(1);
      })
      .catch(() => setError('Product not found or unavailable.'))
      .finally(() => setLoading(false));
  }, [id]);

  const activeVariant = useMemo(() => {
    if (!product?.variants?.length) return null;
    return product.variants.find(
      (v) =>
        (!selectedSize || (v.size || '').toLowerCase() === selectedSize.toLowerCase()) &&
        (!selectedColour || (v.colour || '').toLowerCase() === selectedColour.toLowerCase())
    );
  }, [product, selectedSize, selectedColour]);

  const maxStock = useMemo(() => {
    if (!product) return 0;
    if (product.variants?.length) {
      return activeVariant ? activeVariant.stockQuantity ?? 0 : 0;
    }
    return product.stockQuantity ?? 0;
  }, [product, activeVariant]);

  const handleAddToCart = () => {
    if (!product) return;
    if (product.availableSizes?.length > 0 && !selectedSize) {
      showToast('Please select a size', 'error');
      return;
    }
    if (product.availableColours?.length > 0 && !selectedColour) {
      showToast('Please select a colour', 'error');
      return;
    }
    if (maxStock <= 0) {
      showToast('This variant is currently out of stock', 'error');
      return;
    }
    addToCart(product, {
      size: selectedSize,
      colour: selectedColour,
      quantity,
      maxStock,
    });
    showToast(`Added "${product.name}" to your bag`);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-2 gap-10 animate-pulse">
        <div className="aspect-[3/4] bg-neutral-200 rounded-xl" />
        <div className="space-y-4 py-4">
          <div className="h-4 w-24 bg-neutral-200 rounded" />
          <div className="h-8 w-2/3 bg-neutral-200 rounded" />
          <div className="h-6 w-32 bg-neutral-200 rounded" />
          <div className="h-24 w-full bg-neutral-200 rounded" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <p className="text-neutral-600">{error || 'Product not found'}</p>
        <Link to="/products" className="mt-4 inline-block text-sm font-medium underline">
          Back to all products
        </Link>
      </div>
    );
  }

  const images = product.images || [];
  const mainImage = images[selectedImage]?.imageUrl;
  const hasDiscount = product.discountPrice != null && product.discountPrice > 0 && product.discountPrice < product.price;
  const displayPrice = hasDiscount ? product.price - product.discountPrice : product.price;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-500 mb-6">
        <Link to="/" className="hover:text-neutral-900">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        {product.categorySlug && (
          <>
            <Link to={`/category/${product.categorySlug}`} className="hover:text-neutral-900">
              {product.categoryName}
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
          </>
        )}
        {product.subcategorySlug && (
          <>
            <Link to={`/subcategory/${product.subcategorySlug}`} className="hover:text-neutral-900">
              {product.subcategoryName}
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
          </>
        )}
        <span className="text-neutral-900 font-medium">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Image Gallery */}
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
          {images.length > 1 && (
            <div className="flex sm:flex-col gap-3 overflow-x-auto sm:w-20 shrink-0">
              {images.map((img, idx) => (
                <button
                  key={img.id || idx}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`aspect-[3/4] w-16 sm:w-full rounded-md overflow-hidden border-2 transition-colors ${
                    selectedImage === idx ? 'border-neutral-950' : 'border-transparent hover:border-neutral-300'
                  }`}
                >
                  <img
                    src={resolveImageUrl(img.imageUrl)}
                    alt={img.altText || product.name}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="flex-1 aspect-[3/4] rounded-xl overflow-hidden bg-neutral-100">
            {mainImage ? (
              <img
                src={resolveImageUrl(mainImage)}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-sm text-neutral-400">
                No Image Available
              </div>
            )}
          </div>
        </div>

        {/* Product Info */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            {product.brand && (
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-neutral-500">
                {product.brand}
              </p>
            )}
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-2xl font-bold text-neutral-950">
                ₹{displayPrice.toLocaleString('en-IN')}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-base text-neutral-400 line-through">
                    ₹{product.price.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                    Save ₹{product.discountPrice.toLocaleString('en-IN')}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Colour Selector */}
          {product.availableColours?.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-2.5">
                Colour: <span className="text-neutral-950">{selectedColour}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.availableColours.map((colour) => {
                  const active = selectedColour === colour;
                  return (
                    <button
                      key={colour}
                      type="button"
                      onClick={() => setSelectedColour(colour)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border transition-colors ${
                        active
                          ? 'bg-neutral-950 text-white border-neutral-950'
                          : 'bg-white text-neutral-800 border-neutral-200 hover:border-neutral-900'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5" />}
                      {colour}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size Selector */}
          {product.availableSizes?.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-2.5">
                Size: <span className="text-neutral-950">{selectedSize}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.availableSizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[48px] px-3.5 py-2 text-xs font-semibold rounded-md border transition-colors ${
                        active
                          ? 'bg-neutral-950 text-white border-neutral-950'
                          : 'bg-white text-neutral-800 border-neutral-200 hover:border-neutral-900'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Stock & Quantity */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-neutral-600">
              {maxStock > 0 ? (
                <span className="text-emerald-700">In Stock ({maxStock} available)</span>
              ) : (
                <span className="text-red-600">Out of Stock</span>
              )}
            </p>

            <div className="flex items-center gap-4 pt-1">
              <div className="inline-flex items-center border border-neutral-300 rounded-md">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2.5 text-neutral-700 hover:bg-neutral-50"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-semibold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, maxStock), q + 1))}
                  className="p-2.5 text-neutral-700 hover:bg-neutral-50"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={maxStock <= 0}
                onClick={handleAddToCart}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-6 bg-neutral-950 text-white text-sm font-semibold rounded-md hover:bg-neutral-800 disabled:bg-neutral-300 disabled:cursor-not-allowed transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                {maxStock > 0 ? 'Add to Bag' : 'Sold Out'}
              </button>
            </div>

            <p className="text-xs text-[#70452B] bg-amber-50 border border-amber-200 rounded-md px-3 py-2">
              Online order not available — please visit your nearest{' '}
              <span className="font-semibold">SARVI Collection</span> store to buy this product.
            </p>
          </div>

          {/* Description */}
          {product.description && (
            <div className="pt-6 border-t border-neutral-200">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-900 mb-2">
                Product Details
              </h3>
              <p className="text-sm text-neutral-600 leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

