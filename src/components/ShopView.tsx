import React, { useMemo, useState } from 'react';
import { ChevronRight, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { PageView, Product } from '../types';
import { CAR_BRANDS_DATA, COLOR_OPTIONS, HERO_BANNER_IMAGE } from '../data/seedData';
import { ProductCard } from './ProductCard';

interface ShopViewProps {
  products: Product[];
  title?: string;
  subtitle?: string;
  selectedBrands: string[];
  onToggleBrand: (brand: string) => void;
  selectedColor: string | null;
  onSelectColor: (color: string | null) => void;
  priceRange: string;
  onSelectPriceRange: (range: string) => void;
  searchQuery: string;
  onClearFilters: () => void;
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onNavigate: (page: PageView) => void;
}

const PRICE_RANGES = [
  { id: 'all', label: 'All Prices' },
  { id: '0-1999', label: '₹0 - ₹1,999' },
  { id: '2000-2999', label: '₹2,000 - ₹2,999' },
  { id: '3000-3999', label: '₹3,000 - ₹3,999' },
  { id: '4000+', label: '₹4,000+' },
];

export const ShopView: React.FC<ShopViewProps> = ({
  products,
  title = 'Car Seat Covers',
  subtitle = 'Automotive Car Seat Covers',
  selectedBrands,
  onToggleBrand,
  selectedColor,
  onSelectColor,
  priceRange,
  onSelectPriceRange,
  searchQuery,
  onClearFilters,
  wishlistIds,
  onToggleWishlist,
  onSelectProduct,
  onAddToCart,
  onNavigate,
}) => {
  const [sortBy, setSortBy] = useState<'popularity' | 'price-asc' | 'price-desc' | 'rating' | 'discount'>('popularity');
  const [showAllBrands, setShowAllBrands] = useState(false);

  const visibleBrands = showAllBrands ? CAR_BRANDS_DATA : CAR_BRANDS_DATA.slice(0, 5);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (!p.isActive) return false;
      if (q) {
        const matchesQuery =
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.color.toLowerCase().includes(q) ||
          p.carBrands.some((b) => b.toLowerCase().includes(q));
        if (!matchesQuery) return false;
      }
      if (selectedBrands.length > 0) {
        const hasBrand = selectedBrands.some((b) => p.carBrands.includes(b));
        if (!hasBrand) return false;
      }
      if (selectedColor && p.color.toLowerCase() !== selectedColor.toLowerCase()) {
        return false;
      }
      if (priceRange === '0-1999' && p.price > 1999) return false;
      if (priceRange === '2000-2999' && (p.price < 2000 || p.price > 2999)) return false;
      if (priceRange === '3000-3999' && (p.price < 3000 || p.price > 3999)) return false;
      if (priceRange === '4000+' && p.price < 4000) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'discount') {
        const da = a.mrp > 0 ? (a.mrp - a.price) / a.mrp : 0;
        const db = b.mrp > 0 ? (b.mrp - b.price) / b.mrp : 0;
        return db - da;
      }
      return b.reviewCount - a.reviewCount;
    });
  }, [products, searchQuery, selectedBrands, selectedColor, priceRange, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-slate-500 mb-4">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="hover:text-slate-900"
        >
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-slate-800">{title}</span>
      </nav>

      {/* Banner Header matching Screenshot Screen 2 */}
      <div className="relative rounded-xl overflow-hidden bg-[#12151b] text-white mb-6 min-h-[140px] flex items-center">
        <img
          src={HERO_BANNER_IMAGE}
          alt={title}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0e1116]/95 via-[#0e1116]/75 to-transparent" />
        <div className="relative z-10 px-6 sm:px-8 py-7">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            {title}
          </h1>
          <p className="text-sm text-[#e5b33d] mt-1 font-medium">{subtitle}</p>
        </div>
      </div>

      {/* Main Filter Sidebar + Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Filter Sidebar */}
        <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="font-display font-bold text-base text-slate-900 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#b68216]" />
              <span>Filter By</span>
            </h2>
            <button
              type="button"
              onClick={onClearFilters}
              className="text-xs font-medium text-slate-500 hover:text-slate-900 inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>

          {/* Price Filter */}
          <div className="py-4 border-b border-slate-100">
            <h3 className="text-xs font-bold text-slate-800 mb-3">Price</h3>
            <div className="space-y-2">
              {PRICE_RANGES.map((range) => (
                <label
                  key={range.id}
                  className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer hover:text-slate-950"
                >
                  <input
                    type="radio"
                    name="price-range"
                    checked={priceRange === range.id}
                    onChange={() => onSelectPriceRange(range.id)}
                    className="accent-[#d4a12a]"
                  />
                  <span className="tabular-nums">{range.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Car Brand Filter */}
          <div className="py-4 border-b border-slate-100">
            <h3 className="text-xs font-bold text-slate-800 mb-3">Car Brand</h3>
            <div className="space-y-2">
              {visibleBrands.map((brand) => (
                <label
                  key={brand.name}
                  className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer hover:text-slate-950"
                >
                  <input
                    type="checkbox"
                    checked={selectedBrands.includes(brand.name)}
                    onChange={() => onToggleBrand(brand.name)}
                    className="accent-[#d4a12a] rounded"
                  />
                  <span>{brand.name}</span>
                </label>
              ))}
            </div>
            {CAR_BRANDS_DATA.length > 5 && (
              <button
                type="button"
                onClick={() => setShowAllBrands((prev) => !prev)}
                className="mt-2.5 text-xs font-semibold text-[#b68216] hover:underline"
              >
                {showAllBrands ? 'Show Less' : 'View More +'}
              </button>
            )}
          </div>

          {/* Color Swatches Filter */}
          <div className="pt-4">
            <h3 className="text-xs font-bold text-slate-800 mb-3">Color</h3>
            <div className="flex flex-wrap items-center gap-2.5">
              {COLOR_OPTIONS.map((c) => {
                const active = selectedColor === c.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    title={c.name}
                    aria-label={`Filter by color ${c.name}`}
                    onClick={() => onSelectColor(active ? null : c.name)}
                    className={`w-7 h-7 rounded-full border-2 transition-transform ${
                      active
                        ? 'border-[#e5b33d] scale-110 ring-2 ring-[#e5b33d]/40'
                        : 'border-slate-300 hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                );
              })}
            </div>
          </div>
        </aside>

        {/* Right Product Listing */}
        <div className="lg:col-span-9">
          <div className="bg-white border border-slate-200 rounded-lg px-4 py-3 mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-slate-600">
              Showing <span className="font-bold text-slate-900 tabular-nums">{filteredProducts.length}</span>{' '}
              seat cover designs
              {searchQuery && (
                <span>
                  {' '}
                  for <span className="font-semibold text-slate-900">"{searchQuery}"</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-select" className="text-xs font-medium text-slate-500">
                Sort By:
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="text-sm font-semibold text-slate-800 border border-slate-200 rounded-md px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-[#e5b33d]"
              >
                <option value="popularity">Popularity</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Customer Rating</option>
                <option value="discount">Highest Discount</option>
              </select>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
              <p className="font-display text-lg font-bold text-slate-900">
                No seat covers matched your filters
              </p>
              <p className="text-sm text-slate-500 mt-1">
                Try clearing a brand or price filter to explore our full catalog.
              </p>
              <button
                type="button"
                onClick={onClearFilters}
                className="mt-5 px-5 py-2.5 bg-[#12151a] text-white text-sm font-semibold rounded-md hover:bg-black"
              >
                Show All Designs
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={onToggleWishlist}
                  onSelectProduct={onSelectProduct}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
