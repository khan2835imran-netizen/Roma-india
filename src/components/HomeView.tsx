import React from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  BadgeIndianRupee,
} from 'lucide-react';
import { PageView, Product, StoreConfig } from '../types';
import {
  CAR_BRANDS_DATA,
  HERO_BANNER_IMAGE,
  SEDAN_BANNER_IMAGE,
} from '../data/seedData';
import { CarBrandEmblem } from './CarBrandEmblem';
import { ProductCard } from './ProductCard';

interface HomeViewProps {
  products: Product[];
  storeConfig: StoreConfig;
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onNavigate: (page: PageView) => void;
  onSelectBrand: (brand: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  products,
  storeConfig,
  wishlistIds,
  onToggleWishlist,
  onSelectProduct,
  onAddToCart,
  onNavigate,
  onSelectBrand,
}) => {
  const featuredProducts = products
    .filter((p) => p.isActive)
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .slice(0, 4);

  const topBrands = CAR_BRANDS_DATA.slice(0, 5);

  return (
    <div>
      {/* 1. Hero Banner (Matches Screenshot Screen 1) */}
      <section className="relative bg-[#0d0f12] text-white overflow-hidden">
        <div className="max-w-7xl mx-auto relative min-h-[380px] lg:min-h-[430px] flex items-center">
          <img
            src={HERO_BANNER_IMAGE}
            alt="Roma India Premium Car Seat Covers"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-85"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#0b0d10]/95 via-[#0b0d10]/70 to-transparent"
            aria-hidden="true"
          />

          <div className="relative z-10 px-6 sm:px-10 py-12 max-w-2xl">
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight leading-[1.1] text-white [text-wrap:balance]">
              {storeConfig.heroTitle}
            </h1>
            <p className="mt-3 text-base sm:text-lg text-[#e5b33d] font-medium tracking-wide">
              {storeConfig.heroSubtitle}
            </p>

            <div className="mt-7">
              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="inline-flex items-center gap-2 bg-[#e5b33d] hover:bg-[#d4a12a] text-[#111317] font-bold text-sm px-6 py-3 rounded-md transition-colors shadow-sm whitespace-nowrap"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* 3 Hero Trust Highlights matching screenshot */}
            <div className="mt-8 flex flex-wrap items-center gap-5 sm:gap-7 pt-5 border-t border-white/15">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-100">
                <Award className="w-5 h-5 text-[#e5b33d] shrink-0" />
                <span>Premium Quality</span>
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-100">
                <CheckCircle2 className="w-5 h-5 text-[#e5b33d] shrink-0" />
                <span>Perfect Fit</span>
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-100">
                <ShieldCheck className="w-5 h-5 text-[#e5b33d] shrink-0" />
                <span>Long Lasting</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop by Car Brand */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              Shop by Car Brand
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('car-models')}
            className="inline-flex items-center gap-1 text-sm font-semibold text-slate-700 hover:text-[#b68216] transition-colors whitespace-nowrap"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {topBrands.map((brand) => (
            <button
              key={brand.name}
              type="button"
              onClick={() => onSelectBrand(brand.name)}
              className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col items-center justify-center gap-2.5 hover:border-[#e5b33d] hover:shadow-sm transition-all group"
            >
              <CarBrandEmblem brand={brand.name} className="w-14 h-9" />
              <span className="text-sm font-semibold text-slate-800 group-hover:text-slate-950 whitespace-nowrap">
                {brand.name}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Our Products (Explore Our Latest Collection) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              Our Products
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Explore Our Latest Collection
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="inline-flex items-center gap-1 text-sm font-semibold text-slate-700 hover:text-[#b68216] transition-colors whitespace-nowrap"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredProducts.map((product) => (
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
      </section>

      {/* 4. Why Choose Roma India ? Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12 pt-4">
        <div className="relative rounded-xl overflow-hidden bg-[#111318] text-white border border-slate-800">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Why Choose {storeConfig.brandName} ?
              </h2>
              <p className="text-sm text-slate-300 mt-2 max-w-xl">
                Direct factory manufacturing with precision CAD patterns tailored for Indian roads and weather.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 mt-7 pt-6 border-t border-white/10">
                <div className="flex flex-col items-start gap-2">
                  <Award className="w-6 h-6 text-[#e5b33d]" />
                  <span className="text-sm font-semibold text-white">Best Quality</span>
                </div>
                <div className="flex flex-col items-start gap-2">
                  <CheckCircle2 className="w-6 h-6 text-[#e5b33d]" />
                  <span className="text-sm font-semibold text-white">Perfect Fit</span>
                </div>
                <div className="flex flex-col items-start gap-2">
                  <BadgeIndianRupee className="w-6 h-6 text-[#e5b33d]" />
                  <span className="text-sm font-semibold text-white">Affordable Price</span>
                </div>
                <div className="flex flex-col items-start gap-2">
                  <Sparkles className="w-6 h-6 text-[#e5b33d]" />
                  <span className="text-sm font-semibold text-white">Trusted Brand</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 relative min-h-[210px]">
              <img
                src={SEDAN_BANNER_IMAGE}
                alt="Executive sedan tailored with Roma India seat covers"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-0 bg-gradient-to-r from-[#111318] via-transparent to-transparent lg:block hidden"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
