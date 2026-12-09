import { useState } from 'react';
import { ShoppingBag, ArrowRight, Minus, Plus, Sparkles, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { assetUrl } from '../utils/assets';

export default function ProductCard({ product }) {
  const { addToCart, buyNow } = useCart();
  const variants = product.variants?.length ? product.variants : [{ label: 'Standard', price: 0 }];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const activeVariant = variants[selectedIdx] || variants[0];
  const lineTotal = Number(activeVariant.price) * qty;

  const handleAddToCart = () => {
    addToCart(product, activeVariant, qty);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <div className="group card-luxury overflow-hidden flex flex-col">
      {/* Product Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#F5F2EB]">
        <img
          src={assetUrl(product.image_url || '/images/hero-dairy.jpg')}
          alt={product.name}
          loading="eager"
          decoding="async"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = assetUrl('/images/hero-dairy.jpg');
          }}
          className="w-full h-full object-cover group-hover:scale-107 transition-transform duration-700 ease-out"
        />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/35 via-black/10 to-transparent pointer-events-none" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.is_bestseller && (
            <span className="bg-[#0F3D2E]/95 backdrop-blur-xs text-[#E5C77B] text-[10px] tracking-wider uppercase font-bold px-2.5 py-1 rounded-full border border-[#C89B3C]/40 shadow-xs">
              Best Seller
            </span>
          )}
          {product.is_special_offer && (
            <span className="bg-gradient-to-r from-[#DFB85C] to-[#C89B3C] text-[#0F3D2E] text-[10px] tracking-wider uppercase font-bold px-2.5 py-1 rounded-full shadow-xs flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              {product.offer_badge || 'Special Offer'}
            </span>
          )}
        </div>

        {/* Category Pill */}
        <span className="absolute bottom-2.5 left-3 bg-white/95 backdrop-blur-xs text-[#0F3D2E] text-[11px] font-semibold px-2.5 py-0.5 rounded-full shadow-xs border border-[#0F3D2E]/10">
          {product.category_name}
        </span>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-[22px] font-bold text-[#0F3D2E] leading-snug group-hover:text-[#185742] transition-colors">
              {product.name}
            </h3>
            <div className="text-right shrink-0">
              <span className="text-xl font-bold text-[#0F3D2E] tracking-tight">
                ₹{activeVariant.price}
              </span>
              <span className="block text-[10px] font-medium text-[#1C2420]/50 -mt-0.5">
                / {activeVariant.label}
              </span>
            </div>
          </div>
          <p className="text-xs sm:text-[13px] text-[#1C2420]/70 mt-1.5 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Variants, Qty & Action Buttons */}
        <div className="space-y-3.5 pt-3 border-t border-[#0F3D2E]/10">
          {/* Pack Size Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {variants.map((v, idx) => (
              <button
                key={v.label}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                  idx === selectedIdx
                    ? 'bg-[#0F3D2E] text-[#F3E5C2] border-[#0F3D2E] shadow-xs ring-2 ring-[#C89B3C]/30'
                    : 'bg-[#FAF9F6] text-[#1C2420]/75 border-[#0F3D2E]/15 hover:border-[#0F3D2E]/40 hover:bg-white'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>

          {/* Quantity & Subtotal */}
          <div className="flex items-center justify-between gap-2 bg-[#FAF9F6] px-3 py-2 rounded-xl border border-[#0F3D2E]/8">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-[#1C2420]/60 uppercase tracking-wider">
                Qty
              </span>
              {qty > 1 && (
                <span className="text-[11px] font-bold text-[#0F3D2E] bg-[#F3E5C2] px-2 py-0.5 rounded-full">
                  ₹{lineTotal}
                </span>
              )}
            </div>
            <div className="inline-flex items-center bg-white border border-[#0F3D2E]/15 rounded-lg shadow-2xs">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="p-1.5 text-[#0F3D2E] hover:bg-[#0F3D2E]/8 rounded-l-lg transition cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-3 text-xs font-bold text-[#0F3D2E] min-w-7 text-center">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                className="p-1.5 text-[#0F3D2E] hover:bg-[#0F3D2E]/8 rounded-r-lg transition cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Upgraded Action Buttons */}
          <div className="grid grid-cols-2 gap-2.5 pt-0.5">
            <button
              type="button"
              onClick={handleAddToCart}
              className={`h-10.5 px-3 rounded-xl text-[13px] transition-all ${
                justAdded
                  ? 'inline-flex items-center justify-center gap-1.5 font-semibold text-white bg-emerald-600 shadow-md whitespace-nowrap cursor-pointer'
                  : 'btn-emerald'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4 text-[#E5C77B]" />
                  <span>Add to Cart</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => buyNow(product, activeVariant, qty)}
              className="btn-gold h-10.5 px-3 rounded-xl text-[13px]"
            >
              <span>Buy Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
