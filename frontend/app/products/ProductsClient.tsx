'use client';
// app/products/ProductsClient.tsx
import { useEffect, useState, useCallback, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { productsAPI, categoriesAPI } from '@/lib/api';
import ProductCard from '@/components/product/ProductCard';
import { ProductCardSkeleton } from '@/components/ui/Skeleton';

const PURITIES  = ['22k', '18k', '14k'];
const OCCASIONS = ['Wedding', 'Daily Wear', 'Festive', 'Anniversary'];

const SORT_OPTIONS = [
  { label: 'Newest First',       value: 'created_at:DESC' },
  { label: 'Price: Low to High', value: 'price:ASC' },
  { label: 'Price: High to Low', value: 'price:DESC' },
  { label: 'Name: A to Z',       value: 'name:ASC' },
];

export default function ProductsClient() {
  const searchParams = useSearchParams();

  const [products,    setProducts]    = useState<any[]>([]);
  const [categories,  setCategories]  = useState<any[]>([]);
  const [loading,     setLoading]     = useState(true);
  const [total,       setTotal]       = useState(0);
  const [page,        setPage]        = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Filters
  const [selCats,    setSelCats]    = useState<number[]>(searchParams.get('category') ? [Number(searchParams.get('category'))] : []);
  const [selPurity,  setSelPurity]  = useState<string[]>(searchParams.get('purity') ? [searchParams.get('purity')!] : []);
  const [selOcc,     setSelOcc]     = useState<string[]>(searchParams.get('occasion') ? [searchParams.get('occasion')!] : []);
  const [minPrice,   setMinPrice]   = useState(searchParams.get('min_price') || '');
  const [maxPrice,   setMaxPrice]   = useState(searchParams.get('max_price') || '');
  const [sortOption, setSortOption] = useState('created_at:DESC');
  const [isFeatured, setIsFeatured] = useState(searchParams.get('is_featured') === 'true');
  const [isNew,      setIsNew]      = useState(searchParams.get('is_new') === 'true');
  const [search,     setSearch]     = useState(searchParams.get('search') || '');

  // Debounced text/numeric inputs to avoid firing an API call on every keystroke
  const [debouncedSearch,   setDebouncedSearch]   = useState(search);
  const [debouncedMinPrice, setDebouncedMinPrice] = useState(minPrice);
  const [debouncedMaxPrice, setDebouncedMaxPrice] = useState(maxPrice);

  const abortRef = useRef<AbortController | null>(null);
  const LIMIT = 12;

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setDebouncedMinPrice(minPrice);
      setDebouncedMaxPrice(maxPrice);
    }, 300);
    return () => clearTimeout(t);
  }, [search, minPrice, maxPrice]);

  useEffect(() => {
    categoriesAPI.get().then(({ data }) => setCategories(data.data || [])).catch(() => {});
  }, []);

  const queryString = searchParams.toString();
  useEffect(() => {
    const params = new URLSearchParams(queryString);
    const categoryIds = (params.get('category') || '')
      .split(',')
      .map(Number)
      .filter(id => Number.isInteger(id) && id > 0);
    const purities = (params.get('purity') || '')
      .split(',')
      .filter(value => PURITIES.includes(value));
    const occasions = (params.get('occasion') || '')
      .split(',')
      .filter(value => OCCASIONS.includes(value));

    setSelCats(categoryIds);
    setSelPurity(purities);
    setSelOcc(occasions);
    setMinPrice(params.get('min_price') || '');
    setMaxPrice(params.get('max_price') || '');
    setIsFeatured(params.get('is_featured') === 'true');
    setIsNew(params.get('is_new') === 'true');
    setSearch(params.get('search') || '');
  }, [queryString]);

  const fetchProducts = useCallback(async (p = 1) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    try {
      const [sort, order] = sortOption.split(':');
      const params: any = { page: p, limit: LIMIT, sort, order };
      if (selCats.length)      params.category    = selCats.join(',');
      if (selPurity.length)    params.purity      = selPurity.join(',');
      if (selOcc.length)       params.occasion    = selOcc.join(',');
      if (debouncedMinPrice)   params.min_price   = debouncedMinPrice;
      if (debouncedMaxPrice)   params.max_price   = debouncedMaxPrice;
      if (isFeatured)          params.is_featured = true;
      if (isNew)               params.is_new      = true;
      if (debouncedSearch)     params.search      = debouncedSearch;

      const { data } = await productsAPI.getAll(params, controller.signal);
      setProducts(data.data || []);
      setTotal(data.pagination?.total || 0);
      setPage(p);
    } catch (err: any) {
      if (err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') return;
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [selCats, selPurity, selOcc, debouncedMinPrice, debouncedMaxPrice, sortOption, isFeatured, isNew, debouncedSearch]);

  useEffect(() => {
    fetchProducts(1);
    return () => abortRef.current?.abort();
  }, [fetchProducts]);

  const clearFilters = () => {
    setSelCats([]); setSelPurity([]); setSelOcc([]);
    setMinPrice(''); setMaxPrice(''); setIsFeatured(false); setIsNew(false); setSearch('');
  };

  const toggle = (arr: any[], val: any, set: (v: any[]) => void) =>
    set(arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val]);

  const activeFilterCount =
    selCats.length + selPurity.length + selOcc.length +
    (minPrice || maxPrice ? 1 : 0) + (isFeatured ? 1 : 0) + (isNew ? 1 : 0) + (search ? 1 : 0);

  const totalPages = Math.ceil(total / LIMIT);

  const filterPanel = (
  <div className="bg-white p-5 sm:p-6 rounded-sm border border-gold/20 shadow-sm">
    <div className="flex justify-between items-center mb-4 pb-4 border-b border-gold/15">
      <div className="font-playfair text-xl font-semibold">Filters</div>
      {activeFilterCount > 0 && (
        <button onClick={clearFilters} className="text-gold-dark text-[10px] font-semibold tracking-[1.4px] hover:text-black transition-colors">
          CLEAR ALL ({activeFilterCount})
        </button>
      )}
    </div>

    <label className="block mb-3">
      <span className="sr-only">Search jewellery</span>
      <input
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="Search jewellery..."
        className="input-gold text-[13px]"
      />
    </label>

    <div className="divide-y divide-gold/15">
      <details className="filter-accordion py-1">
        <summary>
          <span>Category{selCats.length ? ` (${selCats.length})` : ''}</span>
          <span className="filter-chevron" aria-hidden="true">⌄</span>
        </summary>
        <div className="pt-3 pb-2 space-y-3">
          {categories.map(category => (
            <label key={category.id} className="flex items-center justify-between gap-3 cursor-pointer text-[13px] text-gray-600 hover:text-black">
              <span className="flex items-center gap-2.5">
                <input type="checkbox" checked={selCats.includes(category.id)} onChange={() => toggle(selCats, category.id, setSelCats)} />
                {category.name}
              </span>
              <span className="text-gray-400 text-[11px]">{category.product_count}</span>
            </label>
          ))}
        </div>
      </details>

      <details className="filter-accordion py-1">
        <summary>
          <span>Gold Purity{selPurity.length ? ` (${selPurity.length})` : ''}</span>
          <span className="filter-chevron" aria-hidden="true">⌄</span>
        </summary>
        <div className="flex flex-wrap gap-2 pt-3 pb-2">
          {PURITIES.map(purity => {
            const active = selPurity.includes(purity);
            return (
              <button
                key={purity}
                type="button"
                onClick={() => toggle(selPurity, purity, setSelPurity)}
                aria-pressed={active}
                className={`px-3 py-1.5 text-[12px] rounded-sm border transition-colors ${
                  active ? 'bg-black text-gold border-black font-semibold' : 'border-gold/30 text-gray-600 hover:border-gold'
                }`}
              >
                {purity.toUpperCase()}
              </button>
            );
          })}
        </div>
      </details>

      <details className="filter-accordion py-1">
        <summary>
          <span>Occasion{selOcc.length ? ` (${selOcc.length})` : ''}</span>
          <span className="filter-chevron" aria-hidden="true">⌄</span>
        </summary>
        <div className="pt-3 pb-2 space-y-3">
          {OCCASIONS.map(occasion => (
            <label key={occasion} className="flex items-center gap-2.5 cursor-pointer text-[13px] text-gray-600 hover:text-black">
              <input type="checkbox" checked={selOcc.includes(occasion)} onChange={() => toggle(selOcc, occasion, setSelOcc)} />
              {occasion}
            </label>
          ))}
        </div>
      </details>

      <details className="filter-accordion py-1">
        <summary>
          <span>Price Range{minPrice || maxPrice ? ' (set)' : ''}</span>
          <span className="filter-chevron" aria-hidden="true">⌄</span>
        </summary>
        <div className="grid grid-cols-2 gap-2 pt-3 pb-2">
          <label className="text-[11px] text-gray-500">
            Minimum (₹)
            <input value={minPrice} onChange={e => setMinPrice(e.target.value)} placeholder="Any"
              className="input-gold mt-1 text-[12px]" type="number" min="0" />
          </label>
          <label className="text-[11px] text-gray-500">
            Maximum (₹)
            <input value={maxPrice} onChange={e => setMaxPrice(e.target.value)} placeholder="Any"
              className="input-gold mt-1 text-[12px]" type="number" min="0" />
          </label>
        </div>
      </details>

      <details className="filter-accordion py-1">
        <summary>
          <span>Collections{isFeatured || isNew ? ' (set)' : ''}</span>
          <span className="filter-chevron" aria-hidden="true">⌄</span>
        </summary>
        <div className="pt-3 pb-2 space-y-3">
          <label className="flex items-center gap-2.5 cursor-pointer text-[13px] text-gray-600 hover:text-black">
            <input type="checkbox" checked={isFeatured} onChange={e => setIsFeatured(e.target.checked)} />
            Featured designs
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer text-[13px] text-gray-600 hover:text-black">
            <input type="checkbox" checked={isNew} onChange={e => setIsNew(e.target.checked)} />
            New arrivals
          </label>
        </div>
      </details>
    </div>
  </div>
  );

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-7 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* ── Desktop Sidebar ── */}
        <aside className="hidden lg:block w-[250px] flex-shrink-0">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-1">{filterPanel}</div>
        </aside>

        {/* ── Mobile Filter Drawer ── */}
        {filtersOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setFiltersOpen(false)} />
            <div className="relative z-10 w-[88vw] max-w-[360px] bg-ivory h-full overflow-y-auto p-5 shadow-2xl">
              <div className="flex justify-between items-center mb-4">
                <span className="font-playfair text-lg font-bold">Refine Collection</span>
                <button onClick={() => setFiltersOpen(false)} className="text-gray-500 hover:text-black text-xl px-2">✕</button>
              </div>
              {filterPanel}
              <button onClick={() => setFiltersOpen(false)} className="btn-gold w-full py-3 mt-4 text-black text-xs uppercase tracking-[1.5px] rounded-sm">
                Show {total} Pieces
              </button>
            </div>
          </div>
        )}

        {/* ── Products ── */}
        <div className="flex-1">
          {/* Top Bar */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-5 pb-4 border-b border-gold/15">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 border border-gold/40 bg-white text-xs font-semibold tracking-wide rounded-sm"
              >
                Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
              </button>
              <div className="text-gray-500 font-cormorant text-[19px]">
                Showing <strong className="text-black font-semibold">{total}</strong> pieces
              </div>
            </div>
            <select
              value={sortOption}
              onChange={e => setSortOption(e.target.value)}
              aria-label="Sort products"
              className="input-gold sm:w-auto text-[12px] pr-8"
            >
              {SORT_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {/* Active Filter Chips */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-5">
              {selCats.map(id => {
                const cat = categories.find(c => c.id === id);
                return (
                  <button key={`c-${id}`} onClick={() => toggle(selCats, id, setSelCats)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-champ/80 border border-gold/30 text-[11px] rounded-sm hover:border-gold">
                    {cat?.name || `Category #${id}`} <span className="text-gold-dark">×</span>
                  </button>
                );
              })}
              {selPurity.map(p => (
                <button key={`p-${p}`} onClick={() => toggle(selPurity, p, setSelPurity)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-champ/80 border border-gold/30 text-[11px] rounded-sm hover:border-gold">
                  {p.toUpperCase()} Gold <span className="text-gold-dark">×</span>
                </button>
              ))}
              {selOcc.map(o => (
                <button key={`o-${o}`} onClick={() => toggle(selOcc, o, setSelOcc)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-champ/80 border border-gold/30 text-[11px] rounded-sm hover:border-gold">
                  {o} <span className="text-gold-dark">×</span>
                </button>
              ))}
              {search && (
                <button onClick={() => setSearch('')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-champ/80 border border-gold/30 text-[11px] rounded-sm hover:border-gold">
                  &ldquo;{search}&rdquo; <span className="text-gold-dark">×</span>
                </button>
              )}
              {(minPrice || maxPrice) && (
                <button onClick={() => { setMinPrice(''); setMaxPrice(''); }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-champ/80 border border-gold/30 text-[11px] rounded-sm hover:border-gold">
                  ₹{minPrice || '0'} – ₹{maxPrice || 'Any'} <span className="text-gold-dark">×</span>
                </button>
              )}
              {isFeatured && (
                <button onClick={() => setIsFeatured(false)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-champ/80 border border-gold/30 text-[11px] rounded-sm hover:border-gold">
                  Featured <span className="text-gold-dark">×</span>
                </button>
              )}
              {isNew && (
                <button onClick={() => setIsNew(false)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-champ/80 border border-gold/30 text-[11px] rounded-sm hover:border-gold">
                  New Arrivals <span className="text-gold-dark">×</span>
                </button>
              )}
            </div>
          )}

          {/* Grid */}
          {loading
            ? <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                {Array.from({ length: 6 }).map((_, i) => <ProductCardSkeleton key={i} />)}
              </div>
            : products.length === 0
            ? <div className="text-center py-20 bg-white border border-gold/15 rounded-sm">
                <div className="text-5xl text-gold mb-4">✦</div>
                <div className="font-playfair text-2xl mb-2">No pieces match your filters</div>
                <div className="text-gray-500 text-sm mb-6">Try broadening your price range or clearing a filter</div>
                <button onClick={clearFilters} className="btn-gold px-6 py-3 text-black text-xs uppercase tracking-[1.5px] rounded-sm">
                  Reset All Filters
                </button>
              </div>
            : <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                {products.map(p => <ProductCard key={p.id} product={p} />)}
              </div>}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-10">
              <button onClick={() => fetchProducts(page - 1)} disabled={page === 1}
                className="px-4 py-2 border border-gold/30 bg-white text-sm disabled:opacity-30 hover:bg-gold hover:text-black transition-colors rounded-sm">
                ‹
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                <button key={n} onClick={() => fetchProducts(n)}
                  className={`px-4 py-2 border text-sm transition-colors rounded-sm ${n === page ? 'bg-black text-gold border-black font-semibold' : 'bg-white border-gold/30 hover:bg-gold/15'}`}>
                  {n}
                </button>
              ))}
              <button onClick={() => fetchProducts(page + 1)} disabled={page === totalPages}
                className="px-4 py-2 border border-gold/30 bg-white text-sm disabled:opacity-30 hover:bg-gold hover:text-black transition-colors rounded-sm">
                ›
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
