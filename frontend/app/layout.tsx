// app/layout.tsx
import type { Metadata } from 'next';
import { Playfair_Display, Cormorant_Garamond, Jost } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import GoldTicker from '@/components/layout/GoldTicker';
import { CartProvider }     from '@/context/CartContext';
import { AuthProvider }     from '@/context/AuthContext';
import { WishlistProvider } from '@/context/WishlistContext';
import { Toaster }         from 'react-hot-toast';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-cormorant',
  display: 'swap',
});

const jost = Jost({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-jost',
  display: 'swap',
});

export const metadata: Metadata = {
  title: { default: 'Balaji Jewellers — Crafted with Devotion, Worn with Pride', template: '%s | Balaji Jewellers' },
  description: 'Shop BIS Hallmark certified 22K & 18K gold jewellery online. Rings, necklaces, earrings, bangles, pendants and chains. Authentic craftsmanship since 1985.',
  keywords: ['gold jewellery', 'BIS hallmark', '22K gold', 'bridal jewellery', 'Balaji Jewellers'],
  openGraph: {
    title: 'Balaji Jewellers',
    description: 'Crafted with Devotion, Worn with Pride',
    type: 'website',
    locale: 'en_IN',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${cormorant.variable} ${jost.variable}`}>
      <body className="antialiased selection:bg-gold/25 selection:text-black">
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <GoldTicker />
              <Navbar />
              <main className="min-h-[70vh]">{children}</main>
              <Footer />
              <Toaster
                position="bottom-right"
                toastOptions={{
                  duration: 3000,
                  style: {
                    background: '#0A0A0A',
                    color: '#F5E6C8',
                    border: '1px solid rgba(201,168,76,0.35)',
                    fontFamily: 'var(--font-jost), sans-serif',
                    fontSize: '13px',
                    boxShadow: '0 14px 36px rgba(0,0,0,0.28)',
                  },
                }}
              />
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
