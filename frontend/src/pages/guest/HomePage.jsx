import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  Truck,
  RefreshCw,
  ShieldCheck,
  Award,
  Mail,
} from 'lucide-react';
import { storeApi } from '../../api/storeApi';
import { resolveImageUrl } from '../../api/axiosClient';
import ProductCard from '../../components/ProductCard';
import { ProductGridSkeleton } from '../../components/LoadingSkeleton';
import { useToast } from '../../context/ToastContext';

export default function HomePage() {
  const { showToast } = useToast();
  const [collections, setCollections] = useState([]);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [storefront, setStorefront] = useState({ heroImageUrl: '', promoImageUrl: '' });
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  useEffect(() => {
    Promise.all([
      storeApi.getCollections().catch(() => []),
      storeApi.getCategories().catch(() => []),
      storeApi.getProducts({ sort: 'newest', limit: 8 }).catch(() => []),
      storeApi.getStorefrontSettings().catch(() => ({})),
    ])
      .then(([cols, cats, prods, sf]) => {
        setCollections(cols || []);
        setCategories(cats || []);
        setProducts(prods || []);
        setStorefront(sf || {});
      })
      .finally(() => setLoading(false));
  }, []);

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    showToast('Thank you for subscribing to SARVI COLLECTION updates!');
    setNewsletterEmail('');
  };

  const latestProducts = products.slice(0, 8);
  const bestSellers = products.length > 4 ? products.slice(0, 4) : products;

  return (
    <div className="bg-[#F5EFE6] text-[#382418]">
      {/* 1. Editorial Hero Section */}
      <section className="bg-[#E9DDCE] border-b border-[#DCC9B2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFFCF8] border border-[#DCC9B2] text-[11px] font-semibold uppercase tracking-[0.2em] text-[#70452B]">
                <Sparkles className="w-3.5 h-3.5 text-[#A67C52]" /> Luxury Fashion Collections
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#382418] leading-[1.08]">
                Wear Your Style. Own Your Moment.
              </h1>

              <p className="text-base sm:text-lg text-[#5C402D] max-w-xl leading-relaxed">
               Fashion that feels as good as it looks.
              </p>
                <p className="text-base sm:text-lg text-[#5C402D] max-w-xl leading-relaxed">
               Discover effortlessly stylish outfits, from everyday essentials to statement pieces. Find your perfect fit at SARVI COLLECTION.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#70452B] hover:bg-[#5A3621] text-[#FFFCF8] text-sm font-semibold rounded-lg transition-colors shadow-sm"
                >
                  Shop Now <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#featured-collections"
                  className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#FFFCF8] hover:bg-[#F5EFE6] text-[#382418] text-sm font-semibold border border-[#DCC9B2] rounded-lg transition-colors"
                >
                  Explore Collection
                </a>
              </div>

              <div className="pt-4 grid grid-cols-3 gap-4 border-t border-[#DCC9B2] max-w-md text-xs">
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden border border-[#DCC9B2] bg-[#FFFCF8] shadow-md aspect-[4/4.3] max-h-[540px] w-full flex items-center justify-center">
                {storefront.heroImageUrl ? (
                  <img
                    src={resolveImageUrl(storefront.heroImageUrl)}
                    alt="Sarvi Collection Luxury Fashion"
                    className="w-full h-full object-cover object-center"
                    decoding="async"
                    fetchPriority="high"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center p-8 text-center">
                    <img
                      src="/sarvi-logo.jpg"
                      alt="Sarvi Collection"
                      className="w-36 h-36 rounded-full object-cover border-2 border-[#A67C52] shadow-sm"
                    />
                    <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#70452B]">
                      Sarvi Collection
                    </p>
                  </div>
                )}
                <div className="absolute bottom-4 left-4 right-4 bg-[#FFFCF8]/92 backdrop-blur border border-[#DCC9B2] rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A67C52]">
                      New Season Lookbook
                    </p>
                    <p className="text-sm font-bold text-[#382418]">
                      Warm Neutrals &amp; Tailored Essentials
                    </p>
                  </div>
                  <Link
                    to="/products"
                    className="px-3.5 py-2 text-xs font-semibold bg-[#A67C52] hover:bg-[#70452B] text-[#FFFCF8] rounded-lg transition-colors shrink-0"
                  >
                    View Edit
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop by Category (Dynamic from Backend - Admin Images Only) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A67C52]">
              Curated Wardrobe
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#382418]">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/products"
            className="text-sm font-semibold text-[#70452B] hover:underline inline-flex items-center gap-1"
          >
            All Categories <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/category/${cat.slug}`}
              className="group bg-[#FFFCF8] border border-[#DCC9B2] rounded-xl overflow-hidden hover:shadow-md transition-all duration-300 flex flex-col"
            >
              <div className="aspect-[3/3.6] w-full overflow-hidden bg-[#E9DDCE] relative flex items-center justify-center">
                {cat.imageUrl ? (
                  <img
                    src={resolveImageUrl(cat.imageUrl)}
                    alt={cat.name}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-center p-4">
                    <span className="w-14 h-14 rounded-full bg-[#FFFCF8] border border-[#DCC9B2] flex items-center justify-center text-xl font-bold text-[#70452B]">
                      {cat.name?.charAt(0).toUpperCase()}
                    </span>
                    <span className="mt-2 text-xs font-semibold uppercase tracking-widest text-[#70452B]">
                      {cat.name}
                    </span>
                  </div>
                )}
              </div>
              <div className="p-4 flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#382418] group-hover:text-[#70452B]">
                    {cat.name}
                  </h3>
                  {cat.collectionName && (
                    <p className="text-[11px] text-[#7A5E48]">{cat.collectionName}</p>
                  )}
                </div>
                <span className="px-3 py-1.5 text-[11px] font-semibold bg-[#A67C52] group-hover:bg-[#70452B] text-[#FFFCF8] rounded-lg transition-colors">
                  Explore
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Featured Collections (Dynamic from Backend - Admin Images Only) */}
      {collections.length > 0 && (
        <section id="featured-collections" className="bg-[#E9DDCE] border-y border-[#DCC9B2] py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#70452B]">
                Signature Lines
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#382418]">
                Featured Collections
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
              {collections.map((col) => (
                <Link
                  key={col.id}
                  to={`/products?search=${encodeURIComponent(col.name)}`}
                  className="group bg-[#FFFCF8] border border-[#DCC9B2] rounded-xl overflow-hidden hover:shadow-md transition-all"
                >
                  <div className="aspect-[4/4.5] overflow-hidden bg-[#F5EFE6] flex items-center justify-center">
                    {col.imageUrl ? (
                      <img
                        src={resolveImageUrl(col.imageUrl)}
                        alt={col.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-center p-4">
                        <span className="w-16 h-16 rounded-full bg-[#E9DDCE] border border-[#DCC9B2] flex items-center justify-center text-2xl font-bold text-[#70452B]">
                          {col.name?.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="p-4 text-center">
                    <h3 className="text-sm font-bold text-[#382418] group-hover:text-[#70452B]">
                      {col.name}
                    </h3>
                    <p className="text-[11px] text-[#7A5E48] mt-0.5">Shop Collection</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Latest Arrivals (Real Backend Products) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A67C52]">
              Just Landed
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#382418]">
              Latest Arrivals
            </h2>
          </div>
          <Link
            to="/products"
            className="text-sm font-semibold text-[#70452B] hover:underline inline-flex items-center gap-1"
          >
            Shop All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : latestProducts.length === 0 ? (
          <div className="bg-[#FFFCF8] border border-[#DCC9B2] rounded-xl p-10 text-center">
            <p className="text-sm font-semibold text-[#382418]">
              New seasonal pieces are being curated in our studio.
            </p>
            <Link
              to="/products"
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 bg-[#A67C52] text-[#FFFCF8] text-xs font-semibold rounded-lg"
            >
              Browse Catalog
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {latestProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

     




    </div>
  );
}
