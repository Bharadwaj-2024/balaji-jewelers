'use client';
// components/layout/Footer.tsx
import Link from 'next/link';

const COLLECTIONS = [
  ['Rings', '/products?category=1'],
  ['Necklaces', '/products?category=2'],
  ['Earrings', '/products?category=3'],
  ['Bangles', '/products?category=4'],
  ['Pendants', '/products?category=5'],
  ['Chains', '/products?category=6'],
];

const QUICK_LINKS = [
  ['All Collections', '/products'],
  ['New Arrivals', '/products?is_new=true'],
  ['Featured Pieces', '/products?is_featured=true'],
  ['Bridal Jewellery', '/products?occasion=Wedding'],
  ['Festive Picks', '/products?occasion=Festive'],
];

const SUPPORT_LINKS = [
  ['My Orders & Tracking', '/orders'],
  ['My Wishlist', '/wishlist'],
  ['Shopping Cart', '/cart'],
  ['BIS 916 Hallmark Guarantee', '/products'],
  ['7-Day Easy Returns', '/products'],
];

export default function Footer() {
  const waNum = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919876543210';

  return (
    <footer className="bg-[#080808] border-t border-gold/15 pt-16 pb-8">
      <div className="max-w-[1200px] mx-auto px-7">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div>
            <div className="font-playfair text-gold text-[21px] font-bold tracking-[2.5px]">
              BALAJI JEWELLERS
            </div>
            <div className="font-cormorant text-white/50 text-[11px] tracking-[4px] mt-1 mb-4">
              Crafted with Devotion, Worn with Pride
            </div>
            <p className="text-white/45 text-[13px] leading-relaxed max-w-[260px]">
              Your trusted destination for BIS Hallmark certified 22K &amp; 18K gold jewellery since 1985. Transparent live gold pricing on every piece.
            </p>
            <div className="flex gap-2.5 mt-5">
              {[
                { label: 'Instagram', path: 'M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z M17.5 6.5h.01 M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5z' },
                { label: 'Facebook', path: 'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z' },
                { label: 'YouTube', path: 'M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z M9.75 15.02l5.75-3.27-5.75-3.27v6.54z' },
              ].map(s => (
                <a
                  key={s.label}
                  href={`https://wa.me/${waNum}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="w-8 h-8 border border-gold/30 rounded-full flex items-center justify-center text-white/60 hover:text-gold hover:border-gold transition-colors"
                >
                  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                    <path d={s.path} />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          {/* Collections */}
          <div>
            <div className="text-gold text-[11px] tracking-[2px] uppercase font-semibold mb-4">Collections</div>
            {COLLECTIONS.map(([label, href]) => (
              <Link key={label} href={href}
                className="block text-white/45 text-[13px] mb-2.5 hover:text-gold transition-colors">
                {label}
              </Link>
            ))}
          </div>

          {/* Curated */}
          <div>
            <div className="text-gold text-[11px] tracking-[2px] uppercase font-semibold mb-4">Discover</div>
            {QUICK_LINKS.map(([label, href]) => (
              <Link key={label} href={href}
                className="block text-white/45 text-[13px] mb-2.5 hover:text-gold transition-colors">
                {label}
              </Link>
            ))}
          </div>

          {/* Support */}
          <div>
            <div className="text-gold text-[11px] tracking-[2px] uppercase font-semibold mb-4">Customer Care</div>
            {SUPPORT_LINKS.map(([label, href]) => (
              <Link key={label} href={href}
                className="block text-white/45 text-[13px] mb-2.5 hover:text-gold transition-colors">
                {label}
              </Link>
            ))}
          </div>
        </div>

        <div className="gold-line mb-6" />

        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-white/35 text-[12px]">
            © {new Date().getFullYear()} Balaji Jewellers. BIS Certified · GST: 29AXXXX1234X1Z5. All rights reserved.
          </div>
          <a
            href={`https://wa.me/${waNum}`}
            target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-2 bg-[#25D366] px-4 py-2 rounded-full text-white text-[13px] font-semibold hover:bg-[#1fb858] transition-colors shadow-sm"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.59 5.95L0 24l6.3-1.65a11.87 11.87 0 0 0 5.76 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.17-3.47-8.42zM12.07 21.8h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.74.98 1-3.64-.24-.37a9.84 9.84 0 0 1-1.52-5.26c0-5.46 4.44-9.9 9.91-9.9 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.47-4.44 9.9-9.9 9.9zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z"/>
            </svg>
            WhatsApp Support
          </a>
        </div>
      </div>
    </footer>
  );
}
