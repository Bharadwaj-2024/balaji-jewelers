'use client';
// components/home/HeroBanner.tsx
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

const SLIDES = [
  {
    sub:    'Bridal Collection 2026',
    title:  'Royal Bridal',
    em:     'Collection',
    desc:   'Handcrafted 22K BIS Hallmark heirlooms adorned for your most sacred moments.',
    cta:    'Explore Bridal',
    href:   '/products?occasion=Wedding',
    bg:     'from-[#180700] via-[#341403] to-[#080300]',
    glow:   'rgba(201,168,76,0.22)',
    accent: '#E5C97A',
  },
  {
    sub:    'New Arrivals · 2026',
    title:  'Fresh &',
    em:     'Radiant',
    desc:   'Contemporary silhouettes paired with generations of master South Indian artistry.',
    cta:    'Shop New Arrivals',
    href:   '/products?is_new=true',
    bg:     'from-[#050712] via-[#10132e] to-[#05050d]',
    glow:   'rgba(139,159,232,0.18)',
    accent: '#C9A84C',
  },
  {
    sub:    'Festive Edit · Live Gold Rates',
    title:  'Festive',
    em:     'Treasures',
    desc:   'Transparent gold-weight pricing with timeless temple, polki, and kundan designs.',
    cta:    'View Featured',
    href:   '/products?is_featured=true',
    bg:     'from-[#0d0a00] via-[#211a03] to-[#080700]',
    glow:   'rgba(229,201,122,0.2)',
    accent: '#E5C97A',
  },
];

export default function HeroBanner() {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => setIdx(i => (i + 1) % SLIDES.length), 5500);
    return () => clearInterval(timer);
  }, [paused]);

  const s = SLIDES[idx];

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`relative min-h-[540px] h-[82vh] max-h-[760px] overflow-hidden bg-gradient-to-br ${s.bg} transition-colors duration-1000`}
    >
      {/* Ambient radial gold glow */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-1000"
        style={{ background: `radial-gradient(circle at 75% 40%, ${s.glow}, transparent 58%)` }}
      />
      {/* Dot pattern overlay */}
      <div
        className="absolute inset-0 opacity-15 pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(circle, #C9A84C 1px, transparent 1px)', backgroundSize: '42px 42px' }}
      />
      {/* Decorative ornamental rings */}
      <div className="hidden md:block absolute top-[10%] right-[8%] w-80 h-80 rounded-full border border-gold/15 pointer-events-none" />
      <div className="hidden md:block absolute top-[16%] right-[12%] w-52 h-52 rounded-full border border-gold/25 pointer-events-none" />
      <div className="hidden md:block absolute bottom-[14%] left-[4%] w-36 h-36 rounded-full border border-gold/10 pointer-events-none" />

      {/* Content */}
      <div className="relative z-10 max-w-[1200px] mx-auto px-7 sm:px-12 h-full flex flex-col justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="max-w-2xl"
          >
            <div className="inline-flex items-center gap-2.5 text-[12px] tracking-[5px] uppercase mb-4 font-light font-cormorant"
              style={{ color: s.accent }}>
              <span className="w-6 h-px bg-gold/60" />
              {s.sub}
            </div>
            <h1 className="font-playfair text-white font-bold leading-[1.06] mb-5"
              style={{ fontSize: 'clamp(42px, 6vw, 76px)' }}>
              {s.title}<br />
              <em className="font-normal" style={{ color: s.accent }}>{s.em}</em>
            </h1>
            <p className="text-white/70 mb-9 tracking-wide font-cormorant text-[19px] sm:text-[21px] leading-relaxed max-w-xl">
              {s.desc}
            </p>
            <div className="flex gap-3.5 flex-wrap">
              <Link
                href={s.href}
                className="btn-gold px-9 py-4 text-black font-bold text-[12px] tracking-[2px] uppercase rounded-sm inline-flex items-center gap-2"
              >
                {s.cta}
                <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/products"
                className="px-9 py-4 text-white text-[12px] tracking-[2px] uppercase rounded-sm border border-white/25 hover:border-gold hover:text-gold bg-white/5 backdrop-blur-sm transition-all"
              >
                View All Collections
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Subtle trust highlights */}
        <div className="hidden sm:flex items-center gap-7 mt-12 pt-6 border-t border-white/10 max-w-xl text-[11px] tracking-[1.2px] uppercase text-white/55 font-jost">
          <span>✦ BIS 916 Hallmarked</span>
          <span>✦ Insured Delivery</span>
          <span>✦ Transparent Live Rates</span>
        </div>
      </div>

      {/* Prev / Next */}
      {[[-1, '‹', 'left-3 sm:left-5', 'Previous slide'], [1, '›', 'right-3 sm:right-5', 'Next slide']].map(([dir, icon, pos, label]) => (
        <button
          key={String(pos)}
          aria-label={String(label)}
          onClick={() => setIdx(i => (i + Number(dir) + SLIDES.length) % SLIDES.length)}
          className={`absolute ${pos} top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-white text-2xl border border-gold/30 bg-black/25 backdrop-blur-sm hover:bg-gold/25 hover:border-gold transition-all z-20`}
        >
          {icon}
        </button>
      ))}

      {/* Slide indicator & counter */}
      <div className="absolute bottom-7 left-1/2 -translate-x-1/2 flex items-center gap-4 z-20">
        <span className="text-[11px] font-jost tracking-[2px] text-white/45">
          0{idx + 1} / 0{SLIDES.length}
        </span>
        <div className="flex gap-2">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => setIdx(i)}
              className="h-[3px] rounded-full transition-all duration-300"
              style={{ width: i === idx ? 32 : 10, background: i === idx ? '#C9A84C' : 'rgba(255,255,255,.28)' }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
