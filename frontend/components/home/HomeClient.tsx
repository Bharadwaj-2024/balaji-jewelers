'use client';
// components/home/HomeClient.tsx
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { productsAPI, categoriesAPI } from '@/lib/api';
import ProductCard from '@/components/product/ProductCard';
import { ProductCardSkeleton } from '@/components/ui/Skeleton';

const OCCASIONS = [
  {
    name: 'Wedding',
    tag: 'Bridal Trousseau',
    grad: 'from-[#2a0f04] via-[#1a0800] to-[#0a0400]',
    href: '/products?occasion=Wedding',
  },
  {
    name: 'Daily Wear',
    tag: 'Minimalist Elegance',
    grad: 'from-[#061829] via-[#040f1a] to-[#02060c]',
    href: '/products?occasion=Daily+Wear',
  },
  {
    name: 'Festive',
    tag: 'Temple & Heritage',
    grad: 'from-[#281e03] via-[#171100] to-[#090700]',
    href: '/products?occasion=Festive',
  },
  {
    name: 'Anniversary',
    tag: 'Timeless Keepsakes',
    grad: 'from-[#28061a] via-[#17020e] to-[#090105]',
    href: '/products?occasion=Anniversary',
  },
];

const BUDGETS = [
  { label: 'Under ₹15,000', sub: 'Everyday Delicates', max: 15000 },
  { label: '₹15K – ₹50K',   sub: 'Gifting & Festive',  min: 15000, max: 50000 },
  { label: '₹50K – ₹1L',    sub: 'Signature Pieces',   min: 50000, max: 100000 },
  { label: '₹1L & Above',   sub: 'Bridal Heirlooms',   min: 100000 },
];

const TRUST_BADGES = [
  {
    title: 'BIS 916 Hallmark',
    sub: '100% Certified Purity',
    icon: 'hallmark',
  },
  {
    title: 'Live Gold Pricing',
    sub: 'Zero Hidden Markups',
    icon: 'pricing',
  },
  {
    title: 'Insured Shipping',
    sub: 'Free above ₹10,000',
    icon: 'shipping',
  },
  {
    title: '7-Day Easy Returns',
    sub: 'Hassle-free Exchange',
    icon: 'returns',
  },
  {
    title: 'Concierge Support',
    sub: 'WhatsApp · 9AM – 9PM',
    icon: 'support',
  },
];

const REVIEWS = [
  { name: 'Priya Sharma',  city: 'Mumbai',    rating: 5, text: 'Absolutely stunning quality! The necklace was exactly as shown. Fast delivery too. Will definitely recommend to everyone!' },
  { name: 'Ananya Reddy',  city: 'Hyderabad', rating: 5, text: 'Bought the bridal ring set for my wedding. My entire family was amazed by the craftsmanship. 100% authentic gold.' },
  { name: 'Kavitha Nair',  city: 'Kochi',     rating: 5, text: 'The jhumkas are absolutely gorgeous! Perfect for my daughter\'s wedding. The detail work is impeccable and the gold shine is beautiful.' },
];

function SectionHead({ label, title, sub = '', dark = false }: { label: string; title: string; sub?: string; dark?: boolean }) {
  return (
    <div className="text-center mb-12">
      <div className="text-gold text-[13px] tracking-[5px] uppercase mb-2 font-light font-cormorant">{label}</div>
      <h2 className={`font-playfair font-bold mb-3 ${dark ? 'text-white' : 'text-black'}`} style={{ fontSize: 'clamp(26px,3.5vw,40px)' }}>
        {title}
      </h2>
      <div className="flex items-center justify-center gap-3 mb-3">
        <span className="gold-line w-12" />
        <span className="text-gold text-[10px]">✦</span>
        <span className="gold-line w-12" />
      </div>
      {sub && <p className={`${dark ? 'text-white/55' : 'text-gray-500'} font-cormorant text-[18px]`}>{sub}</p>}
    </div>
  );
}

function Stars({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24"
          fill={i < rating ? '#C9A84C' : 'none'} stroke={i < rating ? '#C9A84C' : '#ddd'} strokeWidth="2">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
      ))}
    </div>
  );
}

function TrustIcon({ name }: { name: string }) {
  const shared = {
    width: 25,
    height: 25,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  };

  switch (name) {
    case 'hallmark':
      return (
        <svg {...shared}>
          <path d="M12 2.8 14.3 4l2.6-.1 1.3 2.2 2.3 1-.2 2.6 1.2 2.3-1.5 2-.2 2.6-2.5.6-1.5 2.1-2.4-.8-2.4.8-1.5-2.1-2.5-.6-.2-2.6-1.5-2L6.6 9.7l-.2-2.6 2.3-1L10 3.9z" />
          <path d="m8.8 11.8 2.1 2.1 4.4-4.5" />
        </svg>
      );
    case 'pricing':
      return (
        <svg {...shared}>
          <path d="M5 7h14M5 11h14M8 7c5 0 5 5 0 5H6l8 7" />
          <path d="M4 4.5h16M4 19.5h4" />
        </svg>
      );
    case 'shipping':
      return (
        <svg {...shared}>
          <path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z" />
          <path d="M3.5 7.8 12 12l8.5-4.2M12 12v8.5" />
          <path d="m9.2 8.3 5.6-2.8M16.8 13.2l1.2 1.2 2.2-2.3" />
        </svg>
      );
    case 'returns':
      return (
        <svg {...shared}>
          <path d="M4.2 9a8 8 0 1 1-.1 6" />
          <path d="M4.2 4.8V9h4.2" />
          <path d="M12 7.5v5l3 1.8" />
        </svg>
      );
    default:
      return (
        <svg {...shared}>
          <path d="M4 13v-1a8 8 0 0 1 16 0v1" />
          <rect x="3" y="12" width="4" height="7" rx="2" />
          <rect x="17" y="12" width="4" height="7" rx="2" />
          <path d="M17 19a5 5 0 0 1-5 3h-1" />
          <path d="M12 22h-1" />
        </svg>
      );
  }
}

export default function HomeClient() {
  const [categories, setCategories]     = useState<any[]>([]);
  const [newArrivals, setNewArrivals]   = useState<any[]>([]);
  const [featured,    setFeatured]      = useState<any[]>([]);
  const [loadingNew,  setLoadingNew]    = useState(true);
  const [loadingFeat, setLoadingFeat]   = useState(true);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      categoriesAPI.get(),
      productsAPI.getAll({ is_new: true, limit: 8 }),
      productsAPI.getAll({ is_featured: true, limit: 8 }),
    ]).then(([catRes, newRes, featRes]) => {
      if (!active) return;
      if (catRes.status === 'fulfilled') setCategories(catRes.value.data.data || []);
      if (newRes.status === 'fulfilled') setNewArrivals(newRes.value.data.data || []);
      if (featRes.status === 'fulfilled') setFeatured(featRes.value.data.data || []);
      setLoadingNew(false);
      setLoadingFeat(false);
    });
    return () => { active = false; };
  }, []);

  return (
    <>
      {/* ── Categories ── */}
      <section className="py-20 bg-[#0A0A0A] px-5 sm:px-7">
        <div className="max-w-[1200px] mx-auto">
          <SectionHead label="Browse By" title="Our Collections" dark />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            {categories.length > 0
              ? categories.map((c, i) => (
                  <motion.div
                    key={c.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ delay: i * 0.05, duration: 0.45 }}
                  >
                    <Link href={`/products?category=${c.id}`}
                      className="img-zoom card-hover relative aspect-[3/4] block rounded-sm overflow-hidden border border-gold/20 hover:border-gold/60 cursor-pointer group">
                      {c.image_url
                        ? <Image src={c.image_url} alt={c.name} fill sizes="(max-width: 768px) 33vw, 17vw" className="object-cover" />
                        : <div className="w-full h-full bg-gradient-to-b from-[#1a0f00] to-[#0a0500]" />}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
                      <div className="absolute bottom-3.5 left-2 right-2 text-center">
                        <div className="font-playfair text-white text-[14px] font-semibold group-hover:text-gold transition-colors">{c.name}</div>
                        <div className="text-gold/80 text-[10px] tracking-[1px] mt-0.5">{c.product_count} pieces</div>
                      </div>
                    </Link>
                  </motion.div>
                ))
              : Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="skeleton aspect-[3/4] rounded-sm" />
                ))}
          </div>
        </div>
      </section>

      {/* ── New Arrivals ── */}
      <section className="py-20 px-5 sm:px-7 bg-ivory">
        <div className="max-w-[1200px] mx-auto">
          <SectionHead label="Fresh From The Workshop" title="New Arrivals" sub="Newly hallmarked 22K & 18K designs crafted this season" />
          <div className="scroll-x flex gap-5 pb-3">
            {loadingNew
              ? Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="min-w-[240px] flex-none"><ProductCardSkeleton /></div>
                ))
              : newArrivals.map(p => (
                  <div key={p.id} className="min-w-[240px] max-w-[240px] flex-none">
                    <ProductCard product={p} mini />
                  </div>
                ))}
          </div>
          <div className="text-center mt-8">
            <Link href="/products?is_new=true" className="inline-flex items-center gap-2 text-xs uppercase tracking-[2px] font-semibold text-black hover:text-gold border-b border-gold pb-1 transition-colors">
              Explore All New Arrivals →
            </Link>
          </div>
        </div>
      </section>

      {/* ── Occasions ── */}
      <section className="py-20 px-5 sm:px-7 bg-champ/65">
        <div className="max-w-[1200px] mx-auto">
          <SectionHead label="Curated For" title="Every Occasion" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {OCCASIONS.map(o => (
              <Link
                key={o.name}
                href={o.href}
                className={`card-hover relative aspect-[3/4] rounded-sm overflow-hidden cursor-pointer bg-gradient-to-br ${o.grad} border border-gold/25 hover:border-gold group`}
              >
                <div className="absolute inset-3 border border-gold/20 group-hover:border-gold/45 transition-colors pointer-events-none" />
                <div
                  className="absolute inset-0 opacity-20 pointer-events-none"
                  style={{ background: 'radial-gradient(circle at 50% 30%, rgba(201,168,76,0.45), transparent 65%)' }}
                />
                <div className="absolute inset-0 flex flex-col items-center justify-end p-6 text-center">
                  <div className="text-gold/80 text-[10px] tracking-[3px] uppercase mb-1.5 font-jost">{o.tag}</div>
                  <div className="font-playfair text-white text-xl font-semibold mb-2">{o.name}</div>
                  <div className="gold-line w-10 mb-3" />
                  <div className="text-gold text-[11px] tracking-[2px] group-hover:translate-x-1 transition-transform">
                    SHOP NOW →
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Budget Filter ── */}
      <section className="py-16 px-5 sm:px-7 bg-white border-y border-gold/15">
        <div className="max-w-[1200px] mx-auto text-center">
          <SectionHead label="Find Your" title="Design by Budget" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {BUDGETS.map(b => (
              <Link
                key={b.label}
                href={`/products?${b.min ? `min_price=${b.min}&` : ''}${b.max ? `max_price=${b.max}` : ''}`}
                className="group p-5 border border-gold/30 rounded-sm bg-ivory/60 hover:bg-black hover:border-gold transition-all duration-300"
              >
                <div className="font-playfair text-base sm:text-lg font-bold text-black group-hover:text-gold transition-colors">
                  {b.label}
                </div>
                <div className="text-[11px] text-gray-500 group-hover:text-white/60 mt-1 tracking-wide font-jost">
                  {b.sub}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured ── */}
      <section className="py-20 px-5 sm:px-7 bg-ivory">
        <div className="max-w-[1200px] mx-auto">
          <SectionHead label="Handpicked For You" title="Featured Pieces" sub="Each piece BIS Hallmark certified and authentically crafted" />
          {loadingFeat
            ? <div className="grid grid-cols-2 md:grid-cols-4 gap-5">{Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)}</div>
            : <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                {featured.map(p => <ProductCard key={p.id} product={p} />)}
              </div>}
        </div>
      </section>

      {/* ── Trust Badges ── */}
      <section className="relative overflow-hidden py-16 sm:py-20 px-5 sm:px-7 bg-[#090909]">
        <div className="pointer-events-none absolute inset-0 opacity-50" aria-hidden="true"
          style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(201,168,76,0.12), transparent 58%)' }} />
        <div className="relative max-w-[1320px] mx-auto">
          <div className="text-center mb-9 sm:mb-12">
            <div className="text-gold text-[10px] sm:text-[11px] tracking-[4px] uppercase mb-2 font-medium">The Balaji Promise</div>
            <h2 className="font-playfair text-white text-2xl sm:text-3xl font-semibold">Confidence in every detail</h2>
            <p className="text-white/45 text-sm mt-2">Thoughtful service, from our workshop to your doorstep.</p>
            <div className="gold-line w-14 mx-auto mt-5" />
          </div>
          <div className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
            {TRUST_BADGES.map(b => (
              <div key={b.title} className="group text-center min-h-[190px] flex flex-col items-center justify-center px-4 py-6 sm:px-5 border border-white/10 hover:border-gold/45 rounded-md bg-gradient-to-b from-white/[0.035] to-white/[0.012] hover:from-gold/[0.07] hover:to-white/[0.02] transition-all duration-300">
                <div className="w-14 h-14 mx-auto mb-4 rounded-full border border-gold/35 bg-gold/[0.07] flex items-center justify-center text-gold shadow-[0_0_24px_rgba(201,168,76,0.08)] group-hover:bg-gold/10 group-hover:border-gold/60 group-hover:-translate-y-0.5 transition-all duration-300">
                  <TrustIcon name={b.icon} />
                </div>
                <div className="font-playfair text-white text-[15px] font-semibold mb-1.5">{b.title}</div>
                <div className="text-white/50 text-[12px] leading-relaxed">{b.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Reviews ── */}
      <section className="py-20 px-5 sm:px-7 bg-champ/65">
        <div className="max-w-[1200px] mx-auto">
          <SectionHead label="What Our Customers Say" title="Trusted by Thousands" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {REVIEWS.map(r => (
              <div key={r.name} className="bg-white p-7 rounded-sm border border-gold/15 border-t-[3px] border-t-gold shadow-sm hover:shadow-md transition-shadow">
                <Stars rating={r.rating} />
                <p className="mt-4 mb-5 text-gray-600 leading-relaxed font-cormorant text-[17px]">
                  &ldquo;{r.text}&rdquo;
                </p>
                <div className="flex justify-between items-center pt-3 border-t border-gold/10">
                  <div>
                    <div className="font-semibold text-black text-sm">{r.name}</div>
                    <div className="text-gray-400 text-[12px]">{r.city} · Verified Buyer</div>
                  </div>
                  <div className="text-gold/25 font-playfair text-5xl leading-none select-none">&rdquo;</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
