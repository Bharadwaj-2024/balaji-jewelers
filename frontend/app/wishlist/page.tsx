'use client';
// app/wishlist/page.tsx
import { useWishlist } from '@/context/WishlistContext';
import { useEffect, useState } from 'react';
import { productsAPI } from '@/lib/api';
import ProductCard from '@/components/product/ProductCard';
import { ProductCardSkeleton } from '@/components/ui/Skeleton';
import Link from 'next/link';

export default function WishlistPage() {
  const { ids } = useWishlist();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading]   = useState(false);

  const idsKey = ids.join(',');

  useEffect(() => {
    if (!idsKey) {
      setProducts([]);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    // Single batch request instead of N+1 individual product fetches
    productsAPI.getAll({ ids: idsKey, limit: 50 })
      .then(({ data }) => {
        if (active) setProducts(data.data || []);
      })
      .catch(() => {
        if (active) setProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [idsKey]);

  if (!ids.length) return (
    <div className="max-w-[1200px] mx-auto px-7 py-24 text-center">
      <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-champ border border-gold/30 flex items-center justify-center text-gold text-3xl">
        ♡
      </div>
      <h2 className="font-playfair text-3xl font-bold mb-3">Your wishlist is empty</h2>
      <p className="text-gray-500 mb-8 max-w-md mx-auto">Save your favourite hallmarked pieces here and revisit them anytime with live gold pricing.</p>
      <Link href="/products" className="btn-gold px-8 py-3.5 text-black font-semibold text-xs uppercase tracking-[1.5px] rounded-sm inline-block">
        Browse Collections
      </Link>
    </div>
  );

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-7 py-10">
      <div className="flex items-end justify-between mb-8 pb-4 border-b border-gold/15">
        <div>
          <div className="text-gold-dark text-[11px] tracking-[3px] uppercase font-cormorant">Saved Pieces</div>
          <h1 className="font-playfair text-3xl font-bold">
            My Wishlist <span className="text-gold text-xl">({ids.length})</span>
          </h1>
        </div>
        <Link href="/products" className="text-xs text-gray-500 hover:text-gold transition-colors">
          Continue Shopping →
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {Array.from({ length: Math.min(ids.length, 4) }).map((_, i) => <ProductCardSkeleton key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {products.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
