import React from 'react';
import { PageView, StoreConfig } from '../types';

interface FooterProps {
  storeConfig: StoreConfig;
  onNavigate: (page: PageView) => void;
}

export const Footer: React.FC<FooterProps> = ({ storeConfig, onNavigate }) => {
  return (
    <footer className="bg-[#0d0f12] text-slate-300 border-t border-white/10 mt-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
        <div>
          <div className="font-display text-lg font-bold text-white">
            {storeConfig.brandName}
          </div>
          <p className="text-xs text-[#e5b33d] mt-0.5">{storeConfig.tagline}</p>
          <p className="text-xs text-slate-400 mt-3 leading-relaxed">
            India&apos;s precision-engineered custom-fit car seat cover manufacturer. Factory-direct pricing with nationwide delivery.
          </p>
        </div>

        <div>
          <h3 className="font-display font-bold text-white text-sm mb-3">Quick Links</h3>
          <ul className="space-y-2 text-xs">
            <li>
              <button type="button" onClick={() => onNavigate('home')} className="hover:text-[#e5b33d]">
                Home
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('shop')} className="hover:text-[#e5b33d]">
                Shop Seat Covers
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('car-models')} className="hover:text-[#e5b33d]">
                Car Models
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('factory')} className="hover:text-[#e5b33d]">
                Our Factory
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-display font-bold text-white text-sm mb-3">Customer Care</h3>
          <ul className="space-y-2 text-xs">
            <li>
              <button type="button" onClick={() => onNavigate('orders')} className="hover:text-[#e5b33d]">
                Track Your Order
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('reviews')} className="hover:text-[#e5b33d]">
                Customer Reviews
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('contact')} className="hover:text-[#e5b33d]">
                Contact Us
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('admin')} className="hover:text-[#e5b33d]">
                Seller Admin Hub
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-display font-bold text-white text-sm mb-3">Headquarters</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            {storeConfig.factoryAddress}
          </p>
          <p className="text-xs text-slate-300 mt-2 tabular-nums">
            {storeConfig.supportPhone}
          </p>
          <p className="text-xs text-[#e5b33d] mt-1">{storeConfig.supportEmail}</p>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            © {new Date().getFullYear()} {storeConfig.brandName}. All rights reserved.
          </span>
          <span className="font-mono text-slate-400">{storeConfig.customDomain}</span>
        </div>
      </div>
    </footer>
  );
};
