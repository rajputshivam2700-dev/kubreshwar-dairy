import { useState } from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageCircle,
  Send,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { apiFetch } from '../utils/api';

export default function ContactPage() {
  const { settings } = useStore();
  const [form, setForm] = useState({ name: '', mobile: '', email: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const whatsappClean = String(settings.whatsapp_number || '919876543210').replace(/[^0-9]/g, '');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiFetch('/api/contact', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setSuccess(true);
      setForm({ name: '', mobile: '', email: '', message: '' });
    } catch (err) {
      setError(err.message || 'Could not send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="animate-fade-up pb-20">
      {/* Header */}
      <section className="bg-[#0F3D2E] text-white py-14 px-4 border-b border-[#C89B3C]/30">
        <div className="max-w-5xl mx-auto text-center space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#E5C77B]">
            We’re Here to Help
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold">Contact Kubreshwar Dairy</h1>
          <p className="text-sm sm:text-base text-white/80 max-w-xl mx-auto">
            Have a question about daily milk subscriptions, bulk paneer/ghee orders, or home delivery? Reach out to us directly.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 grid lg:grid-cols-12 gap-8">
        {/* Contact Details */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-[#0F3D2E]/10 shadow-xs space-y-6">
            <h2 className="font-display text-3xl font-bold text-[#0F3D2E]">
              Dairy Store Details
            </h2>

            <div className="space-y-5 text-sm">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#0F3D2E]/5 text-[#0F3D2E] flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5 text-[#C89B3C]" />
                </div>
                <div>
                  <div className="font-bold text-[#0F3D2E]">Phone Number</div>
                  <a href={`tel:${settings.phone}`} className="text-[#1C2420]/75 hover:text-[#0F3D2E]">
                    {settings.phone || '+91 98765 43210'}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#0F3D2E]/5 text-[#0F3D2E] flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5 text-[#C89B3C]" />
                </div>
                <div>
                  <div className="font-bold text-[#0F3D2E]">Email</div>
                  <a href={`mailto:${settings.email}`} className="text-[#1C2420]/75 hover:text-[#0F3D2E]">
                    {settings.email || 'care@kubreshwardairy.com'}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#0F3D2E]/5 text-[#0F3D2E] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-[#C89B3C]" />
                </div>
                <div>
                  <div className="font-bold text-[#0F3D2E]">Dairy Address</div>
                  <p className="text-[#1C2420]/75 leading-relaxed">{settings.address}</p>
                  {settings.maps_link && (
                    <a
                      href={settings.maps_link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-block mt-1 text-xs font-semibold text-[#C89B3C] hover:underline"
                    >
                      Open in Google Maps →
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#0F3D2E]/5 text-[#0F3D2E] flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5 text-[#C89B3C]" />
                </div>
                <div>
                  <div className="font-bold text-[#0F3D2E]">Business Hours</div>
                  <p className="text-[#1C2420]/75">{settings.business_hours}</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#0F3D2E]/10 flex flex-wrap items-center gap-3">
              <a
                href={`https://wa.me/${whatsappClean}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 btn-whatsapp px-5 py-3 rounded-xl text-sm"
              >
                <MessageCircle className="w-5 h-5" />
                <span>WhatsApp Us</span>
              </a>
              {settings.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-3 rounded-xl border border-[#0F3D2E]/15 text-[#0F3D2E] hover:bg-[#0F3D2E] hover:text-white transition"
                  aria-label="Instagram"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
                </a>
              )}
              {settings.facebook_url && (
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-3 rounded-xl border border-[#0F3D2E]/15 text-[#0F3D2E] hover:bg-[#0F3D2E] hover:text-white transition"
                  aria-label="Facebook"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-[#0F3D2E]/10 shadow-xs">
            <h2 className="font-display text-3xl font-bold text-[#0F3D2E] mb-2">
              Send Us a Message
            </h2>
            <p className="text-sm text-[#1C2420]/70 mb-6">
              Fill out the form below for inquiries, feedback, or bulk dairy orders.
            </p>

            {success ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-[#0F3D2E] mx-auto" />
                <h3 className="font-display text-2xl font-bold text-[#0F3D2E]">Message Sent!</h3>
                <p className="text-sm text-[#1C2420]/75">
                  Thank you for contacting Kubreshwar Dairy. Our team will get back to you shortly.
                </p>
                <button
                  onClick={() => setSuccess(false)}
                  className="text-xs font-semibold text-[#0F3D2E] underline cursor-pointer"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-4 py-2.5 rounded-xl">
                    {error}
                  </div>
                )}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0F3D2E] mb-1">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Full name"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#0F3D2E]/20 bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#0F3D2E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0F3D2E] mb-1">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={form.mobile}
                      onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                      placeholder="10-digit mobile number"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#0F3D2E]/20 bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#0F3D2E]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F3D2E] mb-1">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#0F3D2E]/20 bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#0F3D2E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F3D2E] mb-1">
                    Message *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="How can we help you?"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#0F3D2E]/20 bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#0F3D2E]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-emerald px-7 py-3 rounded-xl text-sm"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 text-[#E5C77B]" />}
                  <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Map */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <div className="rounded-2xl overflow-hidden border border-[#0F3D2E]/15 shadow-sm h-80 bg-[#F5F2EB]">
          <iframe
            title="Kubreshwar Dairy Map"
            src={settings.maps_embed_url || 'https://www.google.com/maps?q=Sehore,Madhya+Pradesh&output=embed'}
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </div>
  );
}
