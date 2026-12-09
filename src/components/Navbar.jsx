import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ShoppingBag, Menu, X, Phone, ShieldCheck, MessageCircle } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';

export default function Navbar() {
  const { cartCount, setIsCartOpen, isCartOpen, isCheckoutOpen, toastMessage } = useCart();
  const { settings } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/products', label: 'Products' },
    { to: '/about', label: 'About Us' },
    { to: '/contact', label: 'Contact Us' },
  ];

  const whatsappClean = String(settings.whatsapp_number || '919876543210').replace(/[^0-9]/g, '');

  return (
    <>
      {/* Top Announcement Bar (shows only when an offer banner is set in admin) */}
      {settings.special_offer_banner && (
      <div className="bg-[#0F3D2E] text-[#FAF9F6] text-xs sm:text-[13px] py-2 px-4 border-b border-[#C89B3C]/30">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <p className="font-medium text-[#F3E5C2] truncate">
            {settings.special_offer_banner}
          </p>
          <div className="hidden md:flex items-center gap-5 text-xs text-white/90">
            {settings.phone && (
              <a href={`tel:${settings.phone}`} className="flex items-center gap-1.5 hover:text-[#E5C77B]">
                <Phone className="w-3.5 h-3.5 text-[#C89B3C]" />
                <span>{settings.phone}</span>
              </a>
            )}
            <a
              href={`https://wa.me/${whatsappClean}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 hover:text-[#E5C77B]"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
              <span>Order on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
      )}

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#0F3D2E]/10 shadow-[0_2px_16px_-4px_rgba(15,61,46,0.08)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <Link to="/" onClick={() => setMobileOpen(false)} className="hover:opacity-95">
            <BrandLogo />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1.5 bg-white/80 border border-[#0F3D2E]/10 rounded-full px-2 py-1.5 shadow-2xs">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-4 py-1.5 rounded-full text-sm font-semibold tracking-wide transition ${
                    isActive
                      ? 'bg-[#0F3D2E] text-[#F3E5C2] shadow-xs'
                      : 'text-[#1C2420]/75 hover:text-[#0F3D2E] hover:bg-[#0F3D2E]/5'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F3D2E] px-3.5 py-2 rounded-full border border-[#0F3D2E]/15 bg-white hover:border-[#C89B3C] hover:bg-[#FAF6EC] shadow-2xs"
              title="Admin Dashboard"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#C89B3C]" />
              <span>Admin</span>
            </Link>

            <button
              onClick={() => setIsCartOpen(true)}
              className="btn-emerald px-4 sm:px-5 py-2.5 rounded-full text-sm"
              aria-label="Open shopping cart"
            >
              <ShoppingBag className="w-4 h-4 text-[#E5C77B]" />
              <span className="hidden sm:inline">Basket</span>
              {cartCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 text-[11px] font-bold bg-[#DFB85C] text-[#0F3D2E] rounded-full shadow-2xs">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 rounded-xl border border-[#0F3D2E]/15 bg-white text-[#0F3D2E] hover:bg-[#0F3D2E]/5 cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-[#0F3D2E]/10 bg-white px-4 py-4 space-y-2 shadow-lg">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-4 py-2.5 rounded-xl text-sm font-semibold ${
                    isActive ? 'bg-[#0F3D2E] text-white' : 'text-[#1C2420] hover:bg-[#FAF9F6]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-[#0F3D2E] hover:bg-[#FAF9F6]"
            >
              <ShieldCheck className="w-4 h-4 text-[#C89B3C]" />
              <span>Admin Dashboard</span>
            </Link>
          </div>
        )}
      </header>

      {/* Floating WhatsApp Quick Order Pill */}
      {!isCartOpen && !isCheckoutOpen && (
        <a
          href={`https://wa.me/${whatsappClean}`}
          target="_blank"
          rel="noreferrer"
          className="fixed bottom-5 left-5 z-30 btn-whatsapp px-4 py-2.5 rounded-full text-xs sm:text-sm shadow-xl"
          title="Quick Order on WhatsApp"
        >
          <MessageCircle className="w-4 h-4" />
          <span className="hidden sm:inline">WhatsApp Order</span>
        </a>
      )}

      {/* Floating Toast */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#0F3D2E] text-white px-4 py-3 rounded-xl shadow-2xl border border-[#C89B3C]/60 flex items-center gap-3 animate-fade-up">
          <span className="w-2 h-2 rounded-full bg-[#DFB85C]" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}
    </>
  );
}
