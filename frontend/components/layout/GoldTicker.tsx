'use client';
// components/layout/GoldTicker.tsx
import { useEffect, useState } from 'react';
import { goldRatesAPI } from '@/lib/api';

export default function GoldTicker() {
  const [rates, setRates] = useState({ rate_22k: 6820, rate_18k: 5580, rate_14k: 4300 });

  useEffect(() => {
    goldRatesAPI.get()
      .then(({ data }) => { if (data.data) setRates(data.data); })
      .catch(() => {});
  }, []);

  const items = [
    `22K Gold: ₹${Number(rates.rate_22k).toLocaleString('en-IN')}/g`,
    `18K Gold: ₹${Number(rates.rate_18k).toLocaleString('en-IN')}/g`,
    `14K Gold: ₹${Number(rates.rate_14k).toLocaleString('en-IN')}/g`,
    'BIS 916 Hallmark Certified',
    'Free Insured Shipping above ₹10,000',
    '7-Day Easy Returns',
    '100% Transparent Gold Pricing',
  ];

  const text = `✦  ${items.join('   ·   ')}   `;

  return (
    <div className="bg-[#070707] border-b border-gold/15 text-gold text-[11px] tracking-[0.6px] py-[7px] overflow-hidden font-jost">
      <div className="max-w-[1400px] mx-auto flex items-center">
        <div className="hidden sm:flex items-center gap-1.5 pl-4 pr-3 bg-[#070707] z-10 flex-shrink-0 border-r border-gold/20 text-[10px] uppercase tracking-[1.5px] text-champ">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Live Rates
        </div>
        <div className="ticker-wrap flex-1">
          <span className="ticker-inner">{text}{text}</span>
        </div>
      </div>
    </div>
  );
}
