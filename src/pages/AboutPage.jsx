import { Link } from 'react-router-dom';
import { ShieldCheck, Sparkles, HeartHandshake, Droplets, ArrowRight, CheckCircle2 } from 'lucide-react';
import { assetUrl } from '../utils/assets';

export default function AboutPage() {
  return (
    <div className="animate-fade-up pb-20">
      {/* Hero */}
      <section className="bg-[#0F3D2E] text-white py-16 px-4 border-b border-[#C89B3C]/30">
        <div className="max-w-5xl mx-auto text-center space-y-4">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#E5C77B]">
            Our Story &amp; Values
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold">
            About Kubreshwar Dairy
          </h1>
          <p className="text-base sm:text-lg text-white/80 max-w-2xl mx-auto leading-relaxed">
            Built on a simple promise: every family deserves pure, fresh, and hygienically prepared milk and dairy products every single day.
          </p>
        </div>
      </section>

      {/* Story Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid lg:grid-cols-2 gap-12 items-center">
        <div className="rounded-3xl overflow-hidden border border-[#C89B3C]/35 shadow-xl aspect-[4/3] bg-[#F5F2EB]">
          <img
            src={assetUrl('/images/ghee.jpg')}
            alt="Kubreshwar Dairy pure desi ghee and butter"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="space-y-5">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C89B3C]">
            Who We Are
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F3D2E]">
            Honest Dairy Craftsmanship for Everyday Homes
          </h2>
          <p className="text-[#1C2420]/80 leading-relaxed">
            <strong>Kubreshwar Dairy</strong> was created with a clear purpose: to bring trustworthy, farm-fresh dairy back to daily household kitchens. In a market filled with overly processed and long-stored alternatives, we focus on fresh daily batches—whether it is morning Cow &amp; Buffalo Milk, soft Malai Paneer, thick Matka Dahi, or aromatic Pure Desi Ghee.
          </p>
          <p className="text-[#1C2420]/80 leading-relaxed">
            Every product we offer is prepared with care, clean handling, and respect for traditional Indian dairy methods, ensuring natural taste and nutrition reach your family without compromise.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {[
              'Daily Morning & Evening Batches',
              'No Preservatives or Fillers',
              'Hygienic Stainless & Glass Handling',
              'Direct Local Home Delivery',
            ].map((point) => (
              <div key={point} className="flex items-center gap-2 text-sm font-semibold text-[#0F3D2E]">
                <CheckCircle2 className="w-4 h-4 text-[#C89B3C] shrink-0" />
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="bg-white border-y border-[#0F3D2E]/10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C89B3C]">
              Our Commitment
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F3D2E] mt-1">
              Quality, Hygiene &amp; Customer Trust
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Droplets,
                title: 'Commitment to Quality',
                desc: 'We source and prepare milk and dairy products with strict attention to natural richness, taste, and purity.',
              },
              {
                icon: ShieldCheck,
                title: 'Freshness & Hygiene',
                desc: 'Clean utensils, sanitized preparation areas, and prompt chilling preserve natural freshness from dairy to doorstep.',
              },
              {
                icon: HeartHandshake,
                title: 'Customer Satisfaction',
                desc: 'Responsive local support, transparent pricing, and effortless WhatsApp ordering tailored around your family’s routine.',
              },
              {
                icon: Sparkles,
                title: 'Traditional Care',
                desc: 'From slow-simmered Desi Ghee to freshly pressed Paneer and hand-churned Lassi, taste stays authentic.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-[#FAF9F6] rounded-2xl p-6 border border-[#0F3D2E]/10 space-y-3"
              >
                <div className="w-11 h-11 rounded-xl bg-[#0F3D2E] text-[#E5C77B] flex items-center justify-center">
                  <item.icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-2xl font-bold text-[#0F3D2E]">{item.title}</h3>
                <p className="text-sm text-[#1C2420]/75 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 grid md:grid-cols-2 gap-8">
        <div className="bg-[#0F3D2E] text-white rounded-3xl p-8 sm:p-10 space-y-4 border border-[#C89B3C]/40">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#E5C77B]">
            Our Mission
          </span>
          <h3 className="font-display text-3xl font-bold">
            Delivering Pure Dairy Every Day
          </h3>
          <p className="text-white/80 leading-relaxed">
            Our mission is to make pure, fresh, and hygienically handled milk and traditional dairy products easily accessible to every household through dependable daily service and transparent quality.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-8 sm:p-10 space-y-4 border border-[#0F3D2E]/15 shadow-xs">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C89B3C]">
            Our Vision
          </span>
          <h3 className="font-display text-3xl font-bold text-[#0F3D2E]">
            A Household Name Built on Trust
          </h3>
          <p className="text-[#1C2420]/80 leading-relaxed">
            Our vision is to be the most trusted local dairy brand—known for consistency, cleanliness, and genuine taste across every bottle of milk, jar of ghee, and pack of paneer we serve.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-4 mt-16 text-center space-y-5">
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F3D2E]">
          Experience Freshness You Can Trust
        </h2>
        <div className="flex flex-wrap justify-center gap-4">
          <Link to="/products" className="btn-emerald px-7 py-3.5 rounded-full text-sm sm:text-base">
            <span>Explore Our Products</span>
            <ArrowRight className="w-4 h-4 text-[#E5C77B]" />
          </Link>
          <Link to="/contact" className="btn-outline-emerald px-7 py-3.5 rounded-full text-sm sm:text-base">
            <span>Contact Us</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
