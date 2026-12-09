import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, MessageCircle } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useStore } from '../context/StoreContext';

export default function Footer() {
  const { categories, settings } = useStore();
  const whatsappClean = String(settings.whatsapp_number || '919876543210').replace(/[^0-9]/g, '');

  return (
    <footer className="bg-[#0F3D2E] text-white/90 border-t-4 border-[#C89B3C]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand Column */}
        <div className="space-y-4">
          <BrandLogo light />
          <p className="text-sm text-white/75 leading-relaxed">
            Freshness You Can Trust, Quality You Can Taste. Delivering pure milk, slow-simmered desi ghee, soft paneer, and traditional Indian dairy delicacies daily.
          </p>
          <div className="flex items-center gap-3 pt-1">
            {settings.instagram_url && (
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#C89B3C] hover:text-[#0F3D2E] flex items-center justify-center transition"
                aria-label="Instagram"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
              </a>
            )}
            {settings.facebook_url && (
              <a
                href={settings.facebook_url}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#C89B3C] hover:text-[#0F3D2E] flex items-center justify-center transition"
                aria-label="Facebook"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
              </a>
            )}
            <a
              href={`https://wa.me/${whatsappClean}`}
              target="_blank"
              rel="noreferrer"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#C89B3C] hover:text-[#0F3D2E] flex items-center justify-center transition"
              aria-label="WhatsApp"
            >
              <MessageCircle className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="font-display text-xl font-semibold text-[#E5C77B] mb-4">Quick Links</h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/" className="hover:text-[#E5C77B] transition">Home</Link></li>
            <li><Link to="/products" className="hover:text-[#E5C77B] transition">All Dairy Products</Link></li>
            <li><Link to="/about" className="hover:text-[#E5C77B] transition">About Kubreshwar Dairy</Link></li>
            <li><Link to="/contact" className="hover:text-[#E5C77B] transition">Contact & Location</Link></li>
            <li><Link to="/admin" className="hover:text-[#E5C77B] transition">Admin Portal</Link></li>
          </ul>
        </div>

        {/* Categories */}
        <div>
          <h3 className="font-display text-xl font-semibold text-[#E5C77B] mb-4">Our Categories</h3>
          <ul className="space-y-2.5 text-sm">
            {categories.map((cat) => (
              <li key={cat.id}>
                <Link
                  to={`/products?category=${cat.slug}`}
                  className="hover:text-[#E5C77B] transition"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact Info */}
        <div className="space-y-3 text-sm">
          <h3 className="font-display text-xl font-semibold text-[#E5C77B] mb-4">Visit & Contact</h3>
          {settings.address && (
            <div className="flex items-start gap-2.5 text-white/80">
              <MapPin className="w-4 h-4 text-[#C89B3C] shrink-0 mt-0.5" />
              <span>{settings.address}</span>
            </div>
          )}
          {settings.phone && (
            <div className="flex items-center gap-2.5 text-white/80">
              <Phone className="w-4 h-4 text-[#C89B3C] shrink-0" />
              <a href={`tel:${settings.phone}`} className="hover:text-[#E5C77B]">{settings.phone}</a>
            </div>
          )}
          {settings.email && (
            <div className="flex items-center gap-2.5 text-white/80">
              <Mail className="w-4 h-4 text-[#C89B3C] shrink-0" />
              <a href={`mailto:${settings.email}`} className="hover:text-[#E5C77B]">{settings.email}</a>
            </div>
          )}
          {settings.business_hours && (
            <div className="flex items-start gap-2.5 text-white/80">
              <Clock className="w-4 h-4 text-[#C89B3C] shrink-0 mt-0.5" />
              <span>{settings.business_hours}</span>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-white/10 py-5 px-4 text-center text-xs text-white/60">
        © {new Date().getFullYear()} Kubreshwar Dairy. All rights reserved. Pure &amp; Fresh Every Day.
      </div>
    </footer>
  );
}
