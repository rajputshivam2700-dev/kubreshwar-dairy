import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Truck,
  Droplets,
  HeartHandshake,
  Star,
  MapPin,
  Phone,
  Clock,
  MessageCircle,
  Loader2,
  Send,
  CheckCircle2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { apiFetch } from '../utils/api';
import { assetUrl } from '../utils/assets';
import ProductCard from '../components/ProductCard';

const CATEGORY_IMAGES = {
  'milk-products': '/images/hero-dairy.jpg',
  'traditional-dairy-products': '/images/ghee.jpg',
  'paneer-cheese': '/images/paneer.jpg',
  'curd-other-products': '/images/curd-lassi.jpg',
  'other-products': '/images/sweets-cream.jpg',
};

export default function HomePage() {
  const { categories, products, settings, reviews, setReviews, loading } = useStore();
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [revForm, setRevForm] = useState({ customer_name: '', location: '', rating: 5, comment: '' });
  const [revSaving, setRevSaving] = useState(false);
  const [revSuccess, setRevSuccess] = useState(false);

  const featuredProducts = products.filter((p) => p.is_featured).slice(0, 8);
  const bestsellerProducts = products.filter((p) => p.is_bestseller).slice(0, 4);
  const specialOffers = products.filter((p) => p.is_special_offer).slice(0, 4);

  const whatsappClean = String(settings.whatsapp_number || '919876543210').replace(/[^0-9]/g, '');

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setRevSaving(true);
    try {
      const res = await apiFetch('/api/reviews', {
        method: 'POST',
        body: JSON.stringify(revForm),
      });
      if (res.review) {
        setReviews((prev) => [res.review, ...prev]);
      }
      setRevSuccess(true);
      setRevForm({ customer_name: '', location: '', rating: 5, comment: '' });
      setTimeout(() => {
        setRevSuccess(false);
        setReviewFormOpen(false);
      }, 1800);
    } catch (err) {
      alert(err.message || 'Could not submit review');
    } finally {
      setRevSaving(false);
    }
  };

  return (
    <div className="animate-fade-up">
      {/* HERO SECTION */}
      <section className="relative bg-gradient-to-br from-[#0B2E22] via-[#0F3D2E] to-[#144E3B] text-white overflow-hidden">
        <div className="absolute inset-0 opacity-25 bg-[radial-gradient(circle_at_top_right,#C89B3C,transparent_58%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-22 grid lg:grid-cols-12 gap-10 items-center relative z-10">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-xs border border-[#C89B3C]/50 text-[#E5C77B] text-xs font-semibold tracking-wider uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Kubreshwar Dairy • Pure &amp; Farm Fresh</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[62px] font-bold leading-[1.06] tracking-tight text-white">
              Freshness You Can Trust,{' '}
              <span className="text-[#E5C77B] italic font-semibold">
                Quality You Can Taste.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-white/85 leading-relaxed max-w-xl">
              From farm-fresh Cow &amp; Buffalo Milk to slow-simmered Pure Desi Ghee, soft Malai Paneer, and creamy Matka Dahi—Kubreshwar Dairy delivers honest, unadulterated dairy straight to your family’s table every morning and evening.
            </p>

            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link to="/products" className="btn-gold px-7 py-3.5 rounded-full text-sm sm:text-base">
                <span>Shop Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#featured-products"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/30 backdrop-blur-xs font-semibold px-7 py-3.5 rounded-full text-sm sm:text-base hover:-translate-y-0.5 transition"
              >
                <span>Explore Products</span>
              </a>
            </div>

            {/* Trust Highlights */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/15 max-w-lg">
              <div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-[#E5C77B]">100%</div>
                <div className="text-xs text-white/75">Pure &amp; Unadulterated</div>
              </div>
              <div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-[#E5C77B]">2× Daily</div>
                <div className="text-xs text-white/75">Morning &amp; Evening Fresh</div>
              </div>
              <div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-[#E5C77B]">Direct</div>
                <div className="text-xs text-white/75">WhatsApp Ordering</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden border-2 border-[#C89B3C]/45 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.45)] aspect-[16/11] bg-[#185742]">
              <img
                src={assetUrl('/images/hero-dairy.jpg')}
                alt="Kubreshwar Dairy fresh milk, desi ghee, and paneer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F3D2E]/75 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-3 bg-white/95 backdrop-blur-md text-[#0F3D2E] px-5 py-3.5 rounded-2xl shadow-xl border border-[#C89B3C]/30">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#C89B3C]">
                    Today’s Fresh Batch
                  </p>
                  <p className="text-xs sm:text-sm font-semibold">
                    Cow Milk, Buffalo Milk, Desi Ghee &amp; Soft Paneer
                  </p>
                </div>
                <Link to="/products" className="btn-emerald px-4 py-2 rounded-full text-xs shrink-0">
                  <span>Order Now</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#E5C77B]" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DELIVERY INFO STRIP */}
      {settings.delivery_info && (
        <section className="bg-[#F3E5C2]/75 border-b border-[#C89B3C]/30 py-3.5 px-4">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2.5 text-center text-xs sm:text-sm font-semibold text-[#0F3D2E]">
            <Truck className="w-4 h-4 text-[#C89B3C] shrink-0" />
            <span>{settings.delivery_info}</span>
          </div>
        </section>
      )}

      {/* SHOP BY CATEGORY */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C89B3C]">
              Curated Dairy Range
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F3D2E] mt-1">
              Explore Our Categories
            </h2>
          </div>
          <Link to="/products" className="btn-outline-emerald px-5 py-2.5 rounded-full text-xs sm:text-sm">
            <span>View Full Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.slug}`}
              className="group card-luxury overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#F5F2EB]">
                <img
                  src={assetUrl(cat.image_url || CATEGORY_IMAGES[cat.slug] || '/images/hero-dairy.jpg')}
                  alt={cat.name}
                  loading="eager"
                  decoding="async"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = assetUrl(CATEGORY_IMAGES[cat.slug] || '/images/hero-dairy.jpg');
                  }}
                  className="w-full h-full object-cover group-hover:scale-107 transition-transform duration-700 ease-out"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#0F3D2E] group-hover:text-[#C89B3C] transition">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#1C2420]/65 mt-1 line-clamp-2">{cat.description}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0F3D2E] mt-3 group-hover:gap-2 transition-all">
                  <span>Explore</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#C89B3C]" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section id="featured-products" className="py-16 bg-white border-y border-[#0F3D2E]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C89B3C]">
                Customer Favourites
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F3D2E] mt-1">
                Featured Dairy Products
              </h2>
            </div>
            <Link to="/products" className="btn-emerald px-6 py-3 rounded-full text-sm">
              <span>Shop All Products</span>
              <ArrowRight className="w-4 h-4 text-[#E5C77B]" />
            </Link>
          </div>

          {loading ? (
            <div className="py-16 flex justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-[#0F3D2E]" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SPECIAL OFFERS & BEST SELLERS */}
      {(specialOffers.length > 0 || bestsellerProducts.length > 0) && (
        <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {specialOffers.length > 0 && (
            <div>
              <div className="flex items-center justify-between gap-4 mb-8">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C89B3C]">
                    Handpicked Value
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F3D2E] mt-1">
                    Special Offers &amp; Seasonal Picks
                  </h2>
                </div>
                <Link to="/products?filter=offers" className="btn-outline-emerald px-4 py-2 rounded-full text-xs sm:text-sm">
                  <span>See All</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {specialOffers.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          )}

          {bestsellerProducts.length > 0 && (
            <div>
              <div className="flex items-center justify-between gap-4 mb-8">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C89B3C]">
                    Daily Essentials
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F3D2E] mt-1">
                    Best-Selling Products
                  </h2>
                </div>
                <Link to="/products?filter=bestsellers" className="btn-outline-emerald px-4 py-2 rounded-full text-xs sm:text-sm">
                  <span>See All</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {bestsellerProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* WHY CHOOSE US */}
      <section className="py-16 bg-gradient-to-br from-[#0B2E22] via-[#0F3D2E] to-[#144E3B] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E5C77B]">
              The Kubreshwar Standard
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mt-1">
              Why Families Choose Kubreshwar Dairy
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: Droplets,
                title: 'Pure & Unadulterated',
                desc: 'Zero preservatives, zero synthetic thickeners—only honest, natural milk and dairy crafted fresh.',
              },
              {
                icon: ShieldCheck,
                title: 'Hygienic Handling',
                desc: 'Clean vessels, temperature-controlled chilling, and strict daily sanitation at every step.',
              },
              {
                icon: Truck,
                title: 'Timely Daily Delivery',
                desc: 'Morning and evening batches delivered promptly so your milk, dahi, and paneer arrive fresh.',
              },
              {
                icon: HeartHandshake,
                title: 'Effortless Ordering',
                desc: 'Select your quantities online and confirm your order directly on WhatsApp in seconds.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-white/6 backdrop-blur-xs border border-[#C89B3C]/30 rounded-2xl p-6 hover:bg-white/10 hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-[#C89B3C]/20 text-[#E5C77B] flex items-center justify-center mb-4">
                  <item.icon className="w-6 h-6" />
                </div>
                <h3 className="font-display text-2xl font-bold text-white mb-2">{item.title}</h3>
                <p className="text-sm text-white/75 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C89B3C]">
              Trusted by Households
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F3D2E] mt-1">
              What Our Customers Say
            </h2>
          </div>
          <button
            onClick={() => setReviewFormOpen(!reviewFormOpen)}
            className="btn-outline-emerald px-5 py-2.5 rounded-full text-xs sm:text-sm"
          >
            <span>{reviewFormOpen ? 'Close Review Form' : 'Write a Review'}</span>
          </button>
        </div>

        {reviewFormOpen && (
          <div className="mb-10 bg-white rounded-2xl p-6 border border-[#C89B3C]/40 shadow-md max-w-2xl">
            {revSuccess ? (
              <div className="flex items-center gap-3 text-[#0F3D2E] font-semibold">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>Thank you! Your review has been published.</span>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <h3 className="font-display text-2xl font-bold text-[#0F3D2E]">
                  Share Your Feedback
                </h3>
                <div className="grid sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Your Name *"
                    value={revForm.customer_name}
                    onChange={(e) => setRevForm({ ...revForm, customer_name: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl border border-[#0F3D2E]/20 bg-[#FAF9F6] text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Locality / City"
                    value={revForm.location}
                    onChange={(e) => setRevForm({ ...revForm, location: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl border border-[#0F3D2E]/20 bg-[#FAF9F6] text-sm"
                  />
                  <select
                    value={revForm.rating}
                    onChange={(e) => setRevForm({ ...revForm, rating: Number(e.target.value) })}
                    className="px-3.5 py-2.5 rounded-xl border border-[#0F3D2E]/20 bg-[#FAF9F6] text-sm"
                  >
                    {[5, 4, 3, 2, 1].map((r) => (
                      <option key={r} value={r}>
                        {r} Stars
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={2}
                  required
                  placeholder="Tell us about your experience with Kubreshwar Dairy..."
                  value={revForm.comment}
                  onChange={(e) => setRevForm({ ...revForm, comment: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#0F3D2E]/20 bg-[#FAF9F6] text-sm"
                />
                <button
                  type="submit"
                  disabled={revSaving}
                  className="btn-emerald px-5 py-2.5 rounded-xl text-sm"
                >
                  {revSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 text-[#E5C77B]" />}
                  <span>Submit Review</span>
                </button>
              </form>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {reviews.slice(0, 4).map((rev) => (
            <div
              key={rev.id}
              className="card-luxury p-6 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-1 text-[#C89B3C] mb-3">
                  {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-[#1C2420]/80 leading-relaxed italic">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>
              <div className="pt-3 border-t border-[#0F3D2E]/10">
                <div className="font-bold text-sm text-[#0F3D2E]">{rev.customer_name}</div>
                <div className="text-xs text-[#1C2420]/55">{rev.location}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CONTACT & LOCATION PREVIEW */}
      <section className="py-16 bg-white border-t border-[#0F3D2E]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C89B3C]">
                Visit Our Dairy Store
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F3D2E] mt-1">
                Get in Touch or Visit Us
              </h2>
            </div>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#C89B3C] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-[#0F3D2E]">Dairy Address</div>
                  <div className="text-[#1C2420]/75">{settings.address}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#C89B3C] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-[#0F3D2E]">Phone</div>
                  <a href={`tel:${settings.phone}`} className="text-[#1C2420]/75 hover:text-[#0F3D2E]">
                    {settings.phone}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#C89B3C] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-[#0F3D2E]">Business Hours</div>
                  <div className="text-[#1C2420]/75">{settings.business_hours}</div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={`https://wa.me/${whatsappClean}`}
                target="_blank"
                rel="noreferrer"
                className="btn-whatsapp px-6 py-3 rounded-full text-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>
              <Link to="/contact" className="btn-outline-emerald px-6 py-3 rounded-full text-sm">
                <span>Contact Us</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-[#0F3D2E]/15 shadow-lg h-80 bg-[#F5F2EB]">
            <iframe
              title="Kubreshwar Dairy Location"
              src={settings.maps_embed_url || 'https://www.google.com/maps?q=Sehore,Madhya+Pradesh&output=embed'}
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
