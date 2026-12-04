import React, { useState } from 'react';
import {
  Search,
  ShoppingCart,
  User as UserIcon,
  Heart,
  Package,
  ShieldCheck,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { PageView, StoreConfig } from '../types';

interface HeaderProps {
  activePage: PageView;
  onNavigate: (page: PageView) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: () => void;
  cartCount: number;
  wishlistCount: number;
  onOpenCart: () => void;
  user: User | null;
  isAdmin: boolean;
  onLogin: () => void;
  onLogout: () => void;
  storeConfig: StoreConfig;
}

const NAV_ITEMS: { id: PageView; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'shop', label: 'Shop' },
  { id: 'car-models', label: 'Car Models' },
  { id: 'premium', label: 'Premium Collection' },
  { id: 'factory', label: 'Our Factory' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'contact', label: 'Contact' },
];

export const Header: React.FC<HeaderProps> = ({
  activePage,
  onNavigate,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  cartCount,
  wishlistCount,
  onOpenCart,
  user,
  isAdmin,
  onLogin,
  onLogout,
  storeConfig,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit();
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0d0f12] text-white border-b border-white/10 shadow-md">
      {/* Slim Live Domain & Promo Strip */}
      {storeConfig.announcementText && (
        <div className="bg-[#161920] border-b border-white/5 px-4 py-1.5 text-xs text-slate-300">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <span className="truncate">{storeConfig.announcementText}</span>
            <span className="hidden sm:inline font-mono text-[11px] text-[#e5b33d] whitespace-nowrap shrink-0">
              {storeConfig.customDomain}
            </span>
          </div>
        </div>
      )}

      {/* Primary Brand + Search + Account Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-3 text-left shrink-0 group focus:outline-none"
        >
          <div className="w-10 h-10 rounded-full border-2 border-[#e5b33d] bg-[#1a1d24] flex items-center justify-center shrink-0">
            <svg viewBox="0 0 36 36" className="w-6 h-6" fill="none" aria-hidden="true">
              <path
                d="M11 25V11H19.5C22.5 11 24.5 12.7 24.5 15.3C24.5 17.5 23 19.1 20.4 19.5L25 25H20.8L16.7 19.8H14.5V25H11ZM14.5 16.9H19C20.4 16.9 21.1 16.2 21.1 15.2C21.1 14.2 20.4 13.6 19 13.6H14.5V16.9Z"
                fill="#e5b33d"
              />
            </svg>
          </div>
          <div>
            <div className="font-display text-lg sm:text-xl font-bold tracking-tight text-white leading-none whitespace-nowrap">
              {storeConfig.brandName}
            </div>
            <div className="text-[11px] text-[#e5b33d]/90 font-medium tracking-wide mt-0.5 whitespace-nowrap">
              {storeConfig.tagline}
            </div>
          </div>
        </button>

        {/* Flipkart-style Search Bar */}
        <form onSubmit={handleSubmit} className="hidden md:flex flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search seat covers, car models, colors..."
              className="w-full bg-white text-slate-900 placeholder:text-slate-400 text-sm rounded-md pl-4 pr-10 py-2 focus:outline-none focus:ring-2 focus:ring-[#e5b33d]"
            />
            <button
              type="submit"
              aria-label="Search products"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-900 p-1"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
        </form>

        {/* Right User Actions */}
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('wishlist')}
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 hover:text-[#e5b33d] transition-colors whitespace-nowrap shrink-0 py-1.5 px-2"
          >
            <Heart className="w-4 h-4" />
            <span>Wishlist</span>
            {wishlistCount > 0 && (
              <span className="text-[#e5b33d] tabular-nums">({wishlistCount})</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('orders')}
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 hover:text-[#e5b33d] transition-colors whitespace-nowrap shrink-0 py-1.5 px-2"
          >
            <Package className="w-4 h-4" />
            <span>Orders</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activePage === 'admin'
                  ? 'bg-[#e5b33d] text-[#111317]'
                  : 'bg-[#e5b33d]/15 text-[#e5b33d] border border-[#e5b33d]/40 hover:bg-[#e5b33d] hover:text-[#111317]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Hub</span>
            </button>
          )}

          {user ? (
            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden lg:flex flex-col items-end leading-tight">
                <span className="text-xs font-medium text-white max-w-[120px] truncate">
                  {user.displayName || user.email}
                </span>
                <span className="text-[10px] text-slate-400">
                  {isAdmin ? 'Store Admin' : 'Customer'}
                </span>
              </div>
              <button
                type="button"
                onClick={onLogout}
                title="Sign out"
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-300 hover:text-white bg-white/10 hover:bg-white/15 px-2.5 py-1.5 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onLogin}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-100 hover:text-[#e5b33d] transition-colors whitespace-nowrap shrink-0 py-1.5 px-2"
            >
              <UserIcon className="w-4 h-4 text-[#e5b33d]" />
              <span>Login / Register</span>
            </button>
          )}

          {/* Cart Button */}
          <button
            type="button"
            onClick={onOpenCart}
            aria-label="Open shopping cart"
            className="relative inline-flex items-center gap-1.5 bg-[#1b1f27] hover:bg-[#252a34] border border-white/10 px-3 py-1.5 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingCart className="w-4 h-4 text-[#e5b33d]" />
            <span className="text-xs font-semibold tabular-nums">{cartCount}</span>
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="md:hidden p-1.5 text-slate-200 hover:text-white"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Secondary Navigation Row */}
      <nav className="border-t border-white/10 bg-[#12151b]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 hidden md:flex items-center justify-between gap-6">
          <div className="flex items-center gap-7 overflow-x-auto">
            {NAV_ITEMS.map((item) => {
              const isActive =
                activePage === item.id ||
                (item.id === 'shop' && activePage === 'product');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-[#e5b33d] text-[#e5b33d]'
                      : 'border-transparent text-slate-300 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          {!isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="text-xs font-medium text-slate-400 hover:text-[#e5b33d] transition-colors whitespace-nowrap shrink-0 py-2"
            >
              Seller Admin
            </button>
          )}
        </div>

        {/* Mobile Search + Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden px-4 py-3 space-y-3 border-t border-white/10 bg-[#12151b]">
            <form onSubmit={handleSubmit} className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search products..."
                className="w-full bg-white text-slate-900 text-sm rounded-md pl-3 pr-9 py-2"
              />
              <button
                type="submit"
                aria-label="Search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`text-left px-3 py-2 rounded-md text-sm font-medium ${
                    activePage === item.id
                      ? 'bg-[#e5b33d]/15 text-[#e5b33d]'
                      : 'text-slate-200 hover:bg-white/5'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  onNavigate('orders');
                  setMobileMenuOpen(false);
                }}
                className="text-left px-3 py-2 rounded-md text-sm font-medium text-slate-200 hover:bg-white/5"
              >
                My Orders
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigate('admin');
                  setMobileMenuOpen(false);
                }}
                className="text-left px-3 py-2 rounded-md text-sm font-medium text-[#e5b33d] hover:bg-white/5"
              >
                Seller Admin
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};
