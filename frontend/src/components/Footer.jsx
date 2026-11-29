import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Facebook, Twitter, MapPin, Phone, Mail } from 'lucide-react';
import { storeApi } from '../api/storeApi';

export default function Footer() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    storeApi.getCategories().then((data) => setCategories(data || [])).catch(() => {});
  }, []);

  return (
    <footer className="bg-[#E9DDCE] border-t border-[#DCC9B2] text-[#382418]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/sarvi-logo.jpg"
                alt="Sarvi Collection Logo"
                className="w-12 h-12 rounded-full object-cover border-2 border-[#A67C52] shadow-xs"
              />
              <div>
                <h3 className="text-xl font-bold tracking-[0.18em] uppercase text-[#382418]">
                  SARVI COLLECTION
                </h3>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#70452B] mt-0.5">
                  Style • Quality
                </p>
              </div>
            </div>
            <p className="text-sm text-[#5C402D] max-w-md leading-relaxed">
              Curated menswear, womenswear, ethnic silhouettes, and everyday essentials designed
              with refined tailoring and warm natural tones.
            </p>
            <div className="space-y-1.5 text-xs text-[#5C402D]">
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#70452B]" /> Main Road, Fashion Street, Bengaluru
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#70452B]" /> +91 98765 43210
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#70452B]" /> care@sarvicollection.com
              </p>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#70452B] mb-4">
              Shop Categories
            </h4>
            <ul className="space-y-2.5 text-sm text-[#5C402D]">
              <li>
                <Link to="/products" className="hover:text-[#382418] hover:underline">
                  All Products
                </Link>
              </li>
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <Link to={`/category/${cat.slug}`} className="hover:text-[#382418] hover:underline">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#70452B] mb-4">
              Customer Care
            </h4>
            <ul className="space-y-2.5 text-sm text-[#5C402D]">
              <li>
                <Link to="/cart" className="hover:text-[#382418] hover:underline">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-[#382418] hover:underline">
                  Checkout
                </Link>
              </li>
            </ul>

            <div className="mt-6">
              <p className="text-xs font-bold uppercase tracking-wider text-[#70452B] mb-2.5">
                Follow Us
              </p>
              <div className="flex items-center gap-3">
                <a
                  href="#instagram"
                  aria-label="Instagram"
                  className="p-2 rounded-full bg-[#FFFCF8] border border-[#DCC9B2] text-[#70452B] hover:bg-[#A67C52] hover:text-[#FFFCF8] transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href="#facebook"
                  aria-label="Facebook"
                  className="p-2 rounded-full bg-[#FFFCF8] border border-[#DCC9B2] text-[#70452B] hover:bg-[#A67C52] hover:text-[#FFFCF8] transition-colors"
                >
                  <Facebook className="w-4 h-4" />
                </a>
                <a
                  href="#twitter"
                  aria-label="Twitter"
                  className="p-2 rounded-full bg-[#FFFCF8] border border-[#DCC9B2] text-[#70452B] hover:bg-[#A67C52] hover:text-[#FFFCF8] transition-colors"
                >
                  <Twitter className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#DCC9B2] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#70452B]">
          <p>&copy; {new Date().getFullYear()} Sarvi Collection. All rights reserved.</p>
          <a href="https://novontech.site" target="_blank">Developeb by novontech</a>
        </div>
      </div>
    </footer>
  );
}
