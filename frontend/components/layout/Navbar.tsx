'use client';
// components/layout/Navbar.tsx
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useCart }     from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useAuth }     from '@/context/AuthContext';

const NAV_LINKS = [
  ['Collections', '/products'],
  ['Rings', '/products?category=1'],
  ['Necklaces', '/products?category=2'],
  ['Earrings', '/products?category=3'],
  ['Featured', '/products?is_featured=true'],
];

export default function Navbar() {
  const [scrolled,   setScrolled]   = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen,   setMenuOpen]   = useState(false);
  const [query,      setQuery]      = useState('');
  const { count }   = useCart();
  const { count: wCount } = useWishlist();
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/products?search=${encodeURIComponent(query.trim())}`);
      setSearchOpen(false);
      setQuery('');
    }
  };

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 border-b ${scrolled ? 'bg-black/95 backdrop-blur-md border-gold/25 shadow-xl' : 'bg-black border-gold/10'}`}>
      {/* Main bar */}
      <div className="max-w-[1200px] mx-auto px-5 sm:px-7 flex items-center justify-between h-[66px]">
        {/* Logo */}
        <Link href="/" className="flex flex-col leading-none cursor-pointer group">
          <span className="font-playfair text-gold text-[20px] font-bold tracking-[2.5px] group-hover:text-gold-light transition-colors">
            BALAJI
          </span>
          <span className="font-cormorant text-white/55 text-[10px] tracking-[5.5px] mt-0.5">
            JEWELLERS
          </span>
        </Link>

        {/* Nav Links */}
        <div className="hidden lg:flex gap-5 xl:gap-7 items-center">
          {NAV_LINKS.map(([label, href]) => {
            const isActive = href === '/products' ? pathname === '/products' : false;
            return (
              <Link
                key={label}
                href={href}
                className={`text-[10px] xl:text-[11px] tracking-[1.2px] xl:tracking-[1.6px] uppercase font-medium transition-colors border-b pb-0.5 whitespace-nowrap ${
                  isActive
                    ? 'text-gold border-gold'
                    : 'text-white/75 border-transparent hover:text-gold hover:border-gold/70'
                }`}
              >
                {label}
              </Link>
            );
          })}
        </div>

        {/* Icons */}
        <div className="flex items-center gap-3.5 sm:gap-4">
          {/* Search */}
          <button
            onClick={() => setSearchOpen(o => !o)}
            aria-label="Toggle search"
            className={`p-1.5 rounded-full transition-colors ${searchOpen ? 'text-gold bg-gold/10' : 'text-white/75 hover:text-gold'}`}
          >
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
          </button>

          {/* Wishlist */}
          <Link href="/wishlist" aria-label="Wishlist" className="relative p-1.5 text-white/75 hover:text-gold transition-colors">
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
            {wCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-gold text-black rounded-full min-w-[16px] h-4 px-1 text-[10px] font-bold flex items-center justify-center shadow-sm">
                {wCount}
              </span>
            )}
          </Link>

          {/* Cart */}
          <Link href="/cart" aria-label="Shopping cart" className="relative p-1.5 text-white/75 hover:text-gold transition-colors">
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 0 1-8 0"/>
            </svg>
            {count > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-gold text-black rounded-full min-w-[16px] h-4 px-1 text-[10px] font-bold flex items-center justify-center shadow-sm">
                {count}
              </span>
            )}
          </Link>

          {/* Auth */}
          {user ? (
            <div className="hidden sm:flex items-center gap-3 pl-1 border-l border-white/10">
              <Link href="/orders" className="text-white/75 text-[12px] font-jost hover:text-gold transition-colors">
                Hi, {user.name.split(' ')[0]}
              </Link>
              {user.role === 'admin' && (
                <Link href="/admin" className="border border-gold/60 text-gold text-[11px] px-2.5 py-1 rounded-sm hover:bg-gold hover:text-black transition-all">
                  Admin
                </Link>
              )}
              <button onClick={logout} className="text-white/45 text-[11px] hover:text-red-400 transition-colors">
                Logout
              </button>
            </div>
          ) : (
            <Link href="/auth" className="btn-gold px-4 py-2 text-black text-[12px] tracking-[0.5px] rounded-sm">
              Login
            </Link>
          )}

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMenuOpen(o => !o)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            className="lg:hidden text-white/80 p-1"
          >
            <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              {menuOpen
                ? <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>
                : <><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></>}
            </svg>
          </button>
        </div>
      </div>

      {/* Search bar */}
      {searchOpen && (
        <div className="border-t border-gold/15 px-5 sm:px-7 py-3.5 bg-[#080808] animate-slide-down">
          <form onSubmit={handleSearch} className="max-w-[1200px] mx-auto flex items-center gap-3">
            <svg width="16" height="16" fill="none" stroke="#C9A84C" strokeWidth="2" viewBox="0 0 24 24" className="flex-shrink-0">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              autoFocus
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search rings, temple necklaces, 22K gold, bridal..."
              className="flex-1 bg-transparent border-b border-gold/40 focus:border-gold text-white text-sm py-2 outline-none placeholder:text-white/35 font-jost"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} className="text-white/40 hover:text-white text-xs px-1">
                Clear
              </button>
            )}
            <button type="submit" className="btn-gold px-5 py-2 text-black text-xs font-semibold tracking-wide rounded-sm">
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile menu */}
      {menuOpen && (
        <div id="mobile-navigation" className="lg:hidden bg-[#0A0A0A] border-t border-gold/15 px-6 py-5 flex flex-col gap-4 animate-slide-down">
          {NAV_LINKS.map(([label, href]) => (
            <Link key={label} href={href} onClick={() => setMenuOpen(false)}
              className="text-white/80 text-[13px] tracking-[1.6px] uppercase hover:text-gold transition-colors">
              {label}
            </Link>
          ))}
          {user && (
            <div className="pt-3 mt-1 border-t border-white/10 flex items-center justify-between">
              <Link href="/orders" onClick={() => setMenuOpen(false)} className="text-gold text-sm font-medium">
                My Orders ({user.name.split(' ')[0]})
              </Link>
              <div className="flex items-center gap-3">
                {user.role === 'admin' && (
                  <Link href="/admin" onClick={() => setMenuOpen(false)} className="border border-gold/50 text-gold text-xs px-2.5 py-1">
                    Admin
                  </Link>
                )}
                <button onClick={() => { setMenuOpen(false); logout(); }} className="text-white/50 text-xs hover:text-red-400">
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
