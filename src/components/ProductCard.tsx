import React from 'react';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  onToggleWishlist,
  onSelectProduct,
  onAddToCart,
}) => {
  const discountPercent =
    product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  return (
    <article className="bg-white border border-slate-200/90 rounded-lg overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* Product Media */}
      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden group">
        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          className="w-full h-full block text-left focus:outline-none"
        >
          <img
            src={product.imageUrl}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </button>
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 border border-slate-200 flex items-center justify-center text-slate-600 hover:text-rose-600 transition-colors shadow-sm"
        >
          <Heart
            className={`w-4 h-4 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`}
          />
        </button>
      </div>

      {/* Product Details */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={() => onSelectProduct(product)}
            className="text-left w-full focus:outline-none group"
          >
            <h3 className="font-display font-bold text-[15px] text-slate-900 group-hover:text-[#b68216] transition-colors truncate">
              {product.name}
            </h3>
          </button>

          {/* Unboxed clean metadata */}
          <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1 font-semibold text-amber-600 tabular-nums">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {product.rating.toFixed(1)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {product.reviewCount.toLocaleString('en-IN')} reviews
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{product.color}</span>
          </div>

          {/* Pricing Row */}
          <div className="flex items-baseline gap-2 mt-2.5 flex-wrap">
            <span className="text-lg font-bold text-slate-900 tabular-nums">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {product.mrp > product.price && (
              <>
                <span className="text-xs text-slate-400 line-through tabular-nums">
                  ₹{product.mrp.toLocaleString('en-IN')}
                </span>
                <span className="text-xs font-bold text-emerald-700 tabular-nums">
                  {discountPercent}% OFF
                </span>
              </>
            )}
          </div>
        </div>

        {/* Action Button */}
        <button
          type="button"
          onClick={() => onAddToCart(product)}
          disabled={product.stock <= 0}
          className={`w-full py-2.5 px-4 rounded-md text-xs font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
            product.stock > 0
              ? 'bg-[#16191f] text-white hover:bg-[#262b35]'
              : 'bg-slate-200 text-slate-500 cursor-not-allowed'
          }`}
        >
          <ShoppingCart className="w-3.5 h-3.5 text-[#e5b33d]" />
          <span>{product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}</span>
        </button>
      </div>
    </article>
  );
};
