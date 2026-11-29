import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingBag, Menu, X, ChevronDown } from 'lucide-react';
import { storeApi } from '../api/storeApi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [collections, setCollections] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const { totalItems } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      storeApi.getCollections().catch(() => []),
      storeApi.getCategories().catch(() => []),
    ]).then(([cols, cats]) => {
      setCollections(cols || []);
      setCategories(cats || []);
    });
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : '/products');
    setMobileOpen(false);
  };

  // Top nav collections (e.g. Men, Women, Kids) or fallback to categories
  const navCollections = collections.slice(0, 3);

  return (
    <header className="sticky top-0 z-40 bg-[#FFFCF8]/95 backdrop-blur border-b border-[#DCC9B2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 -ml-2 text-[#382418] hover:text-[#70452B]"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Brand Logo: single click -> Home, double click -> Admin Login */}
          <Link
            to="/"
            onDoubleClick={(e) => {
              e.preventDefault();
              navigate(isAuthenticated ? '/admin' : '/admin/login');
            }}
            className="flex items-center gap-2.5 shrink-0 select-none"
          >
            <img
              src="/sarvi-logo.jpg"
              alt="Sarvi Collection Logo"
              className="w-10 h-10 rounded-full object-cover border border-[#A67C52] shadow-xs"
            />
            <div className="flex flex-col leading-none">
              <span className="text-base sm:text-lg font-bold tracking-[0.16em] text-[#382418] uppercase">
                SARVI
              </span>
              <span className="text-[10px] font-semibold tracking-[0.2em] text-[#A67C52] uppercase">
                Collection
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6">
            <Link
              to="/"
              className="text-sm font-medium text-[#382418] hover:text-[#70452B] transition-colors"
            >
              Home
            </Link>

            {navCollections.map((col) => {
              const colCategories = categories.filter(
                (c) =>
                  (c.collectionSlug && c.collectionSlug === col.slug) ||
                  (col.slug === 'men' && !c.collectionSlug)
              );

              return (
                <div
                  key={col.id}
                  className="relative group"
                  onMouseEnter={() => setOpenDropdown(col.id)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <Link
                    to={`/products?search=${encodeURIComponent(col.name)}`}
                    className="inline-flex items-center gap-1 py-5 text-sm font-medium text-[#382418] hover:text-[#70452B] transition-colors"
                  >
                    {col.name}
                    {colCategories.length > 0 && (
                      <ChevronDown className="w-3.5 h-3.5 text-[#A67C52]" />
                    )}
                  </Link>

                  {colCategories.length > 0 && openDropdown === col.id && (
                    <div className="absolute left-0 top-full w-60 bg-[#FFFCF8] border border-[#DCC9B2] rounded-xl shadow-lg py-2.5 z-50">
                      <div className="px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#A67C52]">
                        {col.name} Categories
                      </div>
                      <div className="my-1 border-t border-[#E9DDCE]" />
                      {colCategories.map((cat) => (
                        <Link
                          key={cat.id}
                          to={`/category/${cat.slug}`}
                          onClick={() => setOpenDropdown(null)}
                          className="block px-4 py-2 text-sm text-[#382418] hover:bg-[#F5EFE6] hover:text-[#70452B]"
                        >
                          {cat.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            <Link
              to="/products"
              className="text-sm font-medium text-[#382418] hover:text-[#70452B] transition-colors"
            >
              All Products
            </Link>
          </nav>

          {/* Search + Cart + Admin */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <form onSubmit={handleSearch} className="hidden md:flex items-center relative">
              <Search className="w-4 h-4 text-[#A67C52] absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search shirts, pants, tees..."
                className="w-48 xl:w-60 pl-9 pr-3 py-1.5 text-sm bg-[#F5EFE6] text-[#382418] placeholder-[#8A6D56] border border-[#DCC9B2] rounded-full focus:bg-[#FFFCF8] focus:border-[#A67C52] focus:outline-none transition-all"
              />
            </form>

            <Link
              to="/cart"
              className="relative p-2 text-[#382418] hover:text-[#70452B] transition-colors"
              aria-label="Shopping bag"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-[#70452B] text-[#FFFCF8] text-[10px] font-semibold">
                  {totalItems}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#DCC9B2] bg-[#FFFCF8] px-4 py-4 space-y-4 max-h-[80vh] overflow-y-auto">
          <form onSubmit={handleSearch} className="relative">
            <Search className="w-4 h-4 text-[#A67C52] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#F5EFE6] border border-[#DCC9B2] rounded-lg focus:outline-none"
            />
          </form>

          <div className="space-y-2.5">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="block text-sm font-semibold text-[#382418] py-1"
            >
              Home
            </Link>
            <Link
              to="/products"
              onClick={() => setMobileOpen(false)}
              className="block text-sm font-semibold text-[#382418] py-1"
            >
              All Products
            </Link>

            {categories.map((cat) => (
              <div key={cat.id} className="border-t border-[#E9DDCE] pt-2">
                <Link
                  to={`/category/${cat.slug}`}
                  onClick={() => setMobileOpen(false)}
                  className="block text-sm font-semibold text-[#382418] py-1"
                >
                  {cat.name}
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
