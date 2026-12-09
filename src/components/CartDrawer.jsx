import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';

export default function CartDrawer() {
  const {
    items,
    cartTotal,
    isCartOpen,
    setIsCartOpen,
    setIsCheckoutOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();
  const { settings } = useStore();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />
      <aside className="relative z-10 w-full max-w-md bg-[#FAF9F6] h-full shadow-2xl flex flex-col border-l border-[#0F3D2E]/15">
        {/* Header */}
        <div className="bg-[#0F3D2E] text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#E5C77B]" />
            <h2 className="font-display text-2xl font-bold">Your Dairy Basket</h2>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            className="p-1.5 rounded-full hover:bg-white/10 transition cursor-pointer"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Delivery Info */}
        {settings.delivery_info && (
          <div className="bg-[#F3E5C2]/60 border-b border-[#C89B3C]/30 px-6 py-2.5 text-xs text-[#0F3D2E] font-medium">
            {settings.delivery_info}
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <div className="w-16 h-16 rounded-full bg-[#0F3D2E]/5 mx-auto flex items-center justify-center text-[#0F3D2E]/40">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <p className="font-display text-2xl font-semibold text-[#0F3D2E]">
                Your basket is empty
              </p>
              <p className="text-sm text-[#1C2420]/65">
                Add farm-fresh milk, desi ghee, paneer, or dahi to get started.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.key}
                className="bg-white rounded-xl p-3.5 border border-[#0F3D2E]/10 flex gap-3.5 items-center shadow-xs"
              >
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="w-16 h-16 rounded-lg object-cover shrink-0 bg-[#F5F2EB]"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-[#0F3D2E] text-sm truncate">{item.name}</h4>
                  <p className="text-xs text-[#1C2420]/60">{item.variantLabel} • ₹{item.price} each</p>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="inline-flex items-center border border-[#0F3D2E]/20 rounded-md">
                      <button
                        onClick={() => updateQuantity(item.key, -1)}
                        className="p-1 text-[#0F3D2E] hover:bg-[#0F3D2E]/10 cursor-pointer"
                        aria-label="Decrease"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-bold">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.key, 1)}
                        className="p-1 text-[#0F3D2E] hover:bg-[#0F3D2E]/10 cursor-pointer"
                        aria-label="Increase"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.key)}
                      className="p-1 text-red-600/70 hover:text-red-700 cursor-pointer"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="text-right font-bold text-[#0F3D2E] text-sm">
                  ₹{item.price * item.quantity}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer / Order Summary */}
        {items.length > 0 && (
          <div className="bg-white border-t border-[#0F3D2E]/15 p-6 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#1C2420]/70">
                <span>Items Total</span>
                <span>₹{cartTotal}</span>
              </div>
              <div className="flex justify-between text-[#1C2420]/70">
                <span>Delivery</span>
                <span className="text-[#0F3D2E] font-medium">
                  {cartTotal >= 299 ? 'Complimentary' : 'Confirmed on WhatsApp'}
                </span>
              </div>
              <div className="flex justify-between text-lg font-bold text-[#0F3D2E] pt-2 border-t border-[#0F3D2E]/10">
                <span>Total Amount</span>
                <span>₹{cartTotal}</span>
              </div>
            </div>

            <div className="flex gap-2.5">
              <button
                onClick={clearCart}
                className="px-4 py-3 rounded-xl border border-[#0F3D2E]/20 text-xs font-semibold text-[#1C2420]/70 hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition cursor-pointer"
              >
                Clear
              </button>
              <button
                onClick={() => {
                  setIsCartOpen(false);
                  setIsCheckoutOpen(true);
                }}
                className="flex-1 btn-emerald py-3 px-5 rounded-xl text-sm"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4 text-[#E5C77B]" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
