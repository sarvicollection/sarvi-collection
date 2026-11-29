import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedAdminRoute from './components/ProtectedAdminRoute';
import AdminLayout from './components/AdminLayout';

import HomePage from './pages/guest/HomePage';
import ProductsPage from './pages/guest/ProductsPage';
import ProductDetailsPage from './pages/guest/ProductDetailsPage';
import CartPage from './pages/guest/CartPage';
import CheckoutPage from './pages/guest/CheckoutPage';

import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminCollectionsPage from './pages/admin/AdminCollectionsPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminProductFormPage from './pages/admin/AdminProductFormPage';
import AdminBillingPage from './pages/admin/AdminBillingPage';
import AdminSalesHistoryPage from './pages/admin/AdminSalesHistoryPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';

function GuestLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5EFE6] text-[#382418]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <Routes>
              {/* Guest Storefront Routes */}
              <Route element={<GuestLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/products" element={<ProductsPage mode="all" />} />
                <Route path="/category/:slug" element={<ProductsPage mode="category" />} />
                <Route path="/subcategory/:slug" element={<ProductsPage mode="subcategory" />} />
                <Route path="/product/:id" element={<ProductDetailsPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
              </Route>

              {/* Admin Auth */}
              <Route path="/admin/login" element={<AdminLoginPage />} />

              {/* Protected Admin Routes */}
              <Route element={<ProtectedAdminRoute />}>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminDashboardPage />} />
                  <Route path="products" element={<AdminProductsPage />} />
                  <Route path="products/new" element={<AdminProductFormPage />} />
                  <Route path="products/:id/edit" element={<AdminProductFormPage />} />
                  <Route path="collections" element={<AdminCollectionsPage />} />
                  <Route path="billing" element={<AdminBillingPage />} />
                  <Route path="sales" element={<AdminSalesHistoryPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                </Route>
              </Route>
            </Routes>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
