import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronRight } from 'lucide-react';
import { storeApi } from '../../api/storeApi';
import ProductCard from '../../components/ProductCard';
import ProductFilters from '../../components/ProductFilters';
import { ProductGridSkeleton } from '../../components/LoadingSkeleton';
import EmptyState from '../../components/EmptyState';

export default function ProductsPage({ mode = 'all' }) {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [metadata, setMetadata] = useState({ sizes: [], colours: [], brands: [] });
  const [contextInfo, setContextInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    size: searchParams.get('size') || '',
    colour: searchParams.get('colour') || '',
    brand: searchParams.get('brand') || '',
    sort: searchParams.get('sort') || 'newest',
  });

  const [debouncedPrice, setDebouncedPrice] = useState({
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
  });

  useEffect(() => {
    const nextSearch = searchParams.get('search') || '';
    setFilters((prev) => (prev.search === nextSearch ? prev : { ...prev, search: nextSearch }));
  }, [searchParams]);

  useEffect(() => {
    if (
      debouncedPrice.minPrice === filters.minPrice &&
      debouncedPrice.maxPrice === filters.maxPrice
    ) {
      return;
    }
    const timer = setTimeout(() => {
      setDebouncedPrice({ minPrice: filters.minPrice, maxPrice: filters.maxPrice });
    }, 350);
    return () => clearTimeout(timer);
  }, [filters.minPrice, filters.maxPrice]);

  useEffect(() => {
    storeApi.getFilterMetadata().then(setMetadata).catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    const fetchContext = async () => {
      if (mode === 'category' && slug) {
        return storeApi.getCategoryBySlug(slug);
      }
      if (mode === 'subcategory' && slug) {
        return storeApi.getSubcategoryBySlug(slug);
      }
      return null;
    };

    const params = {
      search: filters.search,
      minPrice: debouncedPrice.minPrice,
      maxPrice: debouncedPrice.maxPrice,
      size: filters.size,
      colour: filters.colour,
      brand: filters.brand,
      sort: filters.sort,
      ...(mode === 'category' && slug ? { categorySlug: slug } : {}),
      ...(mode === 'subcategory' && slug ? { subcategorySlug: slug } : {}),
    };

    Promise.all([fetchContext().catch(() => null), storeApi.getProducts(params)])
      .then(([ctx, list]) => {
        if (cancelled) return;
        setContextInfo(ctx);
        setProducts(list || []);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.response?.data?.message || 'Failed to load products.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    mode,
    slug,
    filters.search,
    debouncedPrice.minPrice,
    debouncedPrice.maxPrice,
    filters.size,
    filters.colour,
    filters.brand,
    filters.sort,
  ]);

  const resetFilters = () => {
    setFilters({
      search: '',
      minPrice: '',
      maxPrice: '',
      size: '',
      colour: '',
      brand: '',
      sort: 'newest',
    });
    setDebouncedPrice({ minPrice: '', maxPrice: '' });
    setSearchParams({});
  };

  const pageTitle =
    mode === 'category'
      ? contextInfo?.name || 'Category'
      : mode === 'subcategory'
      ? contextInfo?.name || 'Subcategory'
      : filters.search
      ? `Search: "${filters.search}"`
      : 'All Products';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-neutral-500 mb-4">
        <Link to="/" className="hover:text-neutral-900">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        {mode === 'subcategory' && contextInfo?.categorySlug && (
          <>
            <Link to={`/category/${contextInfo.categorySlug}`} className="hover:text-neutral-900">
              {contextInfo.categoryName}
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
          </>
        )}
        <span className="text-neutral-900 font-medium">{pageTitle}</span>
      </nav>

      {/* Header + Subcategory Pills */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950">
            {pageTitle}
          </h1>
          {contextInfo?.description && (
            <p className="mt-1 text-sm text-neutral-500">{contextInfo.description}</p>
          )}
          {mode === 'category' && contextInfo?.subcategories?.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {contextInfo.subcategories.map((sub) => (
                <Link
                  key={sub.id}
                  to={`/subcategory/${sub.slug}`}
                  className="px-3 py-1.5 text-xs font-medium bg-neutral-100 text-neutral-800 rounded-full hover:bg-neutral-950 hover:text-white transition-colors"
                >
                  {sub.name}
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-neutral-300 rounded-md bg-white"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
          </button>

          <select
            value={filters.sort}
            onChange={(e) => setFilters((prev) => ({ ...prev, sort: e.target.value }))}
            className="px-3 py-2 text-sm border border-neutral-200 rounded-md bg-white focus:outline-none focus:border-neutral-900"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name_asc">Name: A to Z</option>
          </select>
        </div>
      </div>

      {/* Main Content */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="hidden lg:block lg:col-span-3">
          <ProductFilters
            filters={filters}
            onChange={setFilters}
            onReset={resetFilters}
            metadata={metadata}
          />
        </div>

        <div className="lg:col-span-9">
          {error ? (
            <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          ) : loading ? (
            <ProductGridSkeleton count={8} />
          ) : products.length === 0 ? (
            <EmptyState
              title="No matching products"
              description="Try clearing some filters or browsing another category."
              actionLabel="Reset Filters"
              onAction={resetFilters}
            />
          ) : (
            <>
              <p className="text-xs text-neutral-500 mb-4">
                Showing {products.length} {products.length === 1 ? 'product' : 'products'}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-8">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Mobile Filters Modal */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex justify-end lg:hidden">
          <div className="w-80 max-w-full bg-white h-full p-5 overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <span className="font-semibold text-neutral-900">Filter Products</span>
              <button type="button" onClick={() => setMobileFiltersOpen(false)}>
                <X className="w-5 h-5 text-neutral-600" />
              </button>
            </div>
            <ProductFilters
              filters={filters}
              onChange={setFilters}
              onReset={resetFilters}
              metadata={metadata}
            />
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full py-2.5 bg-neutral-950 text-white text-sm font-medium rounded-md"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

