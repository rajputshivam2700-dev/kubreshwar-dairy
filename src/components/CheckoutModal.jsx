import { useState } from 'react';
import { X, MessageCircle, CheckCircle2, Loader2, ExternalLink } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { apiFetch } from '../utils/api';
import { buildWhatsAppOrderUrl } from '../utils/whatsapp';

export default function CheckoutModal() {
  const { items, cartTotal, isCheckoutOpen, setIsCheckoutOpen, clearCart } = useCart();
  const { settings } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [completedOrder, setCompletedOrder] = useState(null);

  if (!isCheckoutOpen) return null;

  const handleClose = () => {
    setIsCheckoutOpen(false);
    setError(null);
    if (completedOrder) {
      setCompletedOrder(null);
      setCustomerName('');
      setMobile('');
      setDeliveryAddress('');
      setNotes('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await apiFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          customer_name: customerName,
          mobile,
          delivery_address: deliveryAddress,
          notes,
          items,
        }),
      });

      const whatsappUrl = buildWhatsAppOrderUrl({
        whatsappNumber: res.whatsapp_number || settings.whatsapp_number,
        orderCode: res.order.order_code,
        customerName,
        mobile,
        deliveryAddress,
        items,
        totalAmount: cartTotal,
        notes,
      });

      setCompletedOrder({
        orderCode: res.order.order_code,
        whatsappUrl,
        totalAmount: cartTotal,
      });

      clearCart();
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setError(err.message || 'Could not place order. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={handleClose} />
      <div className="relative z-10 w-full max-w-lg bg-[#FAF9F6] rounded-2xl shadow-2xl border border-[#C89B3C]/40 overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="bg-[#0F3D2E] text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold">WhatsApp Order Checkout</h2>
            <p className="text-xs text-[#E5C77B]">Kubreshwar Dairy • Fresh Home Delivery</p>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-full hover:bg-white/10 transition cursor-pointer"
            aria-label="Close checkout"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {completedOrder ? (
            <div className="text-center py-4 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-[#0F3D2E] mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div>
                <h3 className="font-display text-3xl font-bold text-[#0F3D2E]">Order Saved!</h3>
                <p className="text-sm text-[#1C2420]/75 mt-1">
                  Order Reference: <span className="font-bold text-[#0F3D2E]">{completedOrder.orderCode}</span> • Total: <span className="font-bold">₹{completedOrder.totalAmount}</span>
                </p>
              </div>
              <p className="text-xs text-[#1C2420]/70 bg-white p-3 rounded-xl border border-[#0F3D2E]/10">
                Your order details have been formatted for WhatsApp. If WhatsApp did not open automatically, click the button below to send your order now.
              </p>
              <a
                href={completedOrder.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-whatsapp w-full py-3.5 px-5 rounded-xl text-sm"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Send Order on WhatsApp</span>
                <ExternalLink className="w-4 h-4" />
              </a>
              <button
                onClick={handleClose}
                className="text-sm font-semibold text-[#0F3D2E] hover:underline cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Order Summary Box */}
              <div className="bg-white rounded-xl p-4 border border-[#0F3D2E]/10 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-[#0F3D2E]/70">
                  Order Summary ({items.length} {items.length === 1 ? 'item' : 'items'})
                </div>
                <div className="max-h-36 overflow-y-auto divide-y divide-[#0F3D2E]/8 text-sm">
                  {items.map((i) => (
                    <div key={i.key} className="py-1.5 flex justify-between gap-2">
                      <span className="text-[#1C2420]">
                        {i.name} <span className="text-xs text-[#1C2420]/60">({i.variantLabel} × {i.quantity})</span>
                      </span>
                      <span className="font-semibold text-[#0F3D2E]">₹{i.price * i.quantity}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t border-[#0F3D2E]/15 flex justify-between font-bold text-[#0F3D2E]">
                  <span>Total Payable</span>
                  <span>₹{cartTotal}</span>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-3.5 py-2.5 rounded-xl">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#0F3D2E] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#0F3D2E]/20 bg-white text-sm focus:outline-none focus:border-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F3D2E] mb-1">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#0F3D2E]/20 bg-white text-sm focus:outline-none focus:border-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F3D2E] mb-1">
                  Complete Delivery Address *
                </label>
                <textarea
                  required
                  rows={3}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="House/Flat No., Street, Landmark, Area"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#0F3D2E]/20 bg-white text-sm focus:outline-none focus:border-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F3D2E] mb-1">
                  Preferred Slot / Note (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Morning delivery before 7:30 AM"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#0F3D2E]/20 bg-white text-sm focus:outline-none focus:border-[#0F3D2E]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || items.length === 0}
                className="btn-whatsapp w-full py-3.5 px-5 rounded-xl text-sm"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Preparing Order...</span>
                  </>
                ) : (
                  <>
                    <MessageCircle className="w-5 h-5" />
                    <span>Confirm &amp; Order via WhatsApp</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
