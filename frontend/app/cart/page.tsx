'use client';
// app/cart/page.tsx
import { useCart }   from '@/context/CartContext';
import { formatPrice } from '@/lib/api';
import Image  from 'next/image';
import Link   from 'next/link';
import { useRouter } from 'next/navigation';

const FREE_SHIPPING_THRESHOLD = 10000;

export default function CartPage() {
  const { items, removeItem, updateQty, subtotal, count } = useCart();
  const router = useRouter();

  const gst      = Math.round(subtotal * 0.03);
  const shipping = subtotal > FREE_SHIPPING_THRESHOLD ? 0 : 299;
  const total    = subtotal + gst + shipping;
  const freeShipProgress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  if (!count) return (
    <div className="max-w-[1200px] mx-auto px-7 py-24 text-center">
      <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-champ border border-gold/30 flex items-center justify-center text-gold">
        <svg width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24">
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/>
          <path d="M16 10a4 4 0 0 1-8 0"/>
        </svg>
      </div>
      <h2 className="font-playfair text-3xl font-bold mb-3">Your cart is empty</h2>
      <p className="text-gray-500 mb-8 max-w-md mx-auto">Explore our hallmarked 22K &amp; 18K gold collections and add pieces you love.</p>
      <Link href="/products" className="btn-gold px-8 py-3.5 text-black font-semibold text-xs uppercase tracking-[1.5px] rounded-sm inline-block">
        Explore Collections
      </Link>
    </div>
  );

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-7 py-10">
      <div className="flex items-end justify-between mb-8 pb-4 border-b border-gold/15">
        <div>
          <div className="text-gold-dark text-[11px] tracking-[3px] uppercase font-cormorant">Shopping Bag</div>
          <h1 className="font-playfair text-3xl font-bold">
            Your Cart <span className="text-gold text-xl">({count})</span>
          </h1>
        </div>
        <Link href="/products" className="text-xs text-gray-500 hover:text-gold transition-colors">
          Continue Shopping →
        </Link>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Items */}
        <div className="flex-1 space-y-4">
          {items.map(item => (
            <div key={item.product_id} className="bg-white p-5 flex gap-5 items-start rounded-sm border border-gold/15 shadow-xs hover:border-gold/35 transition-colors">
              <Link href={`/product/${item.product_id}`} className="w-24 h-24 relative flex-shrink-0 rounded-sm overflow-hidden bg-champ block">
                {item.image
                  ? <Image src={item.image} alt={item.name} fill sizes="96px" className="object-cover" />
                  : <div className="w-full h-full flex items-center justify-center text-3xl text-gold/40">✦</div>}
              </Link>
              <div className="flex-1 min-w-0">
                <Link href={`/product/${item.product_id}`} className="font-playfair text-[16px] font-semibold hover:text-gold-dark transition-colors block mb-1">
                  {item.name}
                </Link>
                <div className="text-[11px] text-gold-dark tracking-wide mb-3 uppercase">
                  {item.purity?.toUpperCase()} BIS · {item.gold_weight}g
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center border border-gold/30 rounded-sm bg-ivory/40">
                    <button onClick={() => updateQty(item.product_id, item.quantity - 1)} aria-label="Decrease quantity" className="w-8 h-8 flex items-center justify-center text-lg hover:bg-gold/15 transition-colors">−</button>
                    <span className="w-9 text-center text-sm font-semibold">{item.quantity}</span>
                    <button onClick={() => updateQty(item.product_id, item.quantity + 1)} aria-label="Increase quantity" className="w-8 h-8 flex items-center justify-center text-lg hover:bg-gold/15 transition-colors">+</button>
                  </div>
                  <div className="font-bold text-[17px] text-black">{formatPrice(item.price * item.quantity)}</div>
                  <button onClick={() => removeItem(item.product_id)} className="text-red-400 text-[12px] hover:text-red-600 transition-colors">
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="w-full lg:w-[340px]">
          <div className="bg-white p-6 rounded-sm border border-gold/20 shadow-sm sticky top-24">
            <div className="font-playfair text-xl font-semibold mb-4">Order Summary</div>

            {/* Free shipping progress bar */}
            <div className="mb-5 p-3 bg-ivory rounded-sm border border-gold/15">
              {subtotal > FREE_SHIPPING_THRESHOLD ? (
                <div className="text-[11px] text-emerald-700 font-medium">✦ You&apos;ve unlocked Free Insured Shipping</div>
              ) : (
                <>
                  <div className="text-[11px] text-gray-600 mb-2">
                    Add <strong className="text-black">{formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)}</strong> more for free insured shipping
                  </div>
                  <div className="h-1.5 bg-gold/20 rounded-full overflow-hidden">
                    <div className="h-full bg-gold transition-all duration-500" style={{ width: `${freeShipProgress}%` }} />
                  </div>
                </>
              )}
            </div>

            {[
              ['Subtotal', formatPrice(subtotal)],
              ['GST (3%)', formatPrice(gst)],
              ['Insured Shipping', shipping === 0 ? 'FREE' : formatPrice(shipping)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between text-sm text-gray-600 mb-3">
                <span>{k}</span>
                <span className={v === 'FREE' ? 'text-emerald-600 font-semibold' : 'font-medium text-black'}>{v}</span>
              </div>
            ))}

            <div className="gold-line my-4" />

            <div className="flex justify-between font-playfair text-xl font-bold mb-5">
              <span>Total</span>
              <span className="text-gold-dark">{formatPrice(total)}</span>
            </div>

            <button onClick={() => router.push('/checkout')} className="btn-gold w-full py-4 text-black font-bold text-xs uppercase tracking-[1.5px] rounded-sm">
              Proceed to Checkout →
            </button>
            <div className="text-center text-[11px] text-gray-400 mt-4">
              ✦ 100% BIS 916 Hallmarked · Secure Checkout
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
