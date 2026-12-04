import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  Share2,
  ShoppingCart,
  Star,
  Zap,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { PageView, Product, Review } from '../types';
import { CAR_BRANDS_DATA, SEDAN_BANNER_IMAGE } from '../data/seedData';

interface ProductDetailViewProps {
  product: Product;
  reviews: Review[];
  isWishlisted: boolean;
  user: User | null;
  onToggleWishlist: (id: string) => void;
  onAddToCart: (product: Product, qty: number, carBrand: string, carModel: string) => void;
  onBuyNow: (product: Product, qty: number, carBrand: string, carModel: string) => void;
  onSubmitReview: (data: {
    productId: string;
    productName: string;
    rating: number;
    carModel: string;
    comment: string;
  }) => Promise<void>;
  onLogin: () => void;
  onNavigate: (page: PageView) => void;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  reviews,
  isWishlisted,
  user,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
  onSubmitReview,
  onLogin,
  onNavigate,
}) => {
  const gallery =
    product.galleryUrls && product.galleryUrls.length > 0
      ? product.galleryUrls
      : [product.imageUrl];

  const [activeImage, setActiveImage] = useState(gallery[0]);
  const [quantity, setQuantity] = useState(1);
  const [selectedBrand, setSelectedBrand] = useState(
    product.carBrands[0] || CAR_BRANDS_DATA[0].name
  );
  const brandModels =
    CAR_BRANDS_DATA.find((b) => b.name === selectedBrand)?.models || ['Universal Fit'];
  const [selectedModel, setSelectedModel] = useState(brandModels[0]);

  React.useEffect(() => {
    const nextGallery =
      product.galleryUrls && product.galleryUrls.length > 0
        ? product.galleryUrls
        : [product.imageUrl];
    setActiveImage(nextGallery[0]);
    const nextBrand = product.carBrands[0] || CAR_BRANDS_DATA[0].name;
    setSelectedBrand(nextBrand);
    const nextModels =
      CAR_BRANDS_DATA.find((b) => b.name === nextBrand)?.models || ['Universal Fit'];
    setSelectedModel(nextModels[0]);
    setQuantity(1);
  }, [product.id]);
  const [activeTab, setActiveTab] = useState<'description' | 'specs' | 'reviews'>('description');
  const [shareCopied, setShareCopied] = useState(false);

  // Review form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewCarModel, setReviewCarModel] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const discountPercent =
    product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  const productReviews = reviews.filter(
    (r) => r.productId === product.id || r.productName === product.name
  );

  const handleBrandChange = (brand: string) => {
    setSelectedBrand(brand);
    const models = CAR_BRANDS_DATA.find((b) => b.name === brand)?.models || ['Standard'];
    setSelectedModel(models[0]);
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2000);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onLogin();
      return;
    }
    if (reviewComment.trim().length < 5) return;
    setSubmittingReview(true);
    try {
      await onSubmitReview({
        productId: product.id,
        productName: product.name,
        rating: reviewRating,
        carModel: reviewCarModel.trim() || `${selectedBrand} ${selectedModel}`,
        comment: reviewComment.trim(),
      });
      setReviewComment('');
      setReviewCarModel('');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-slate-500 mb-5">
        <button type="button" onClick={() => onNavigate('home')} className="hover:text-slate-900">
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <button type="button" onClick={() => onNavigate('shop')} className="hover:text-slate-900">
          Car Seat Covers
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-slate-800 truncate">{product.name}</span>
      </nav>

      {/* Main Split Module (Matches Screenshot Screen 3) */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Gallery */}
          <div className="lg:col-span-6 flex flex-col-reverse sm:flex-row gap-4">
            <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:w-20 shrink-0">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(imgUrl)}
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border-2 shrink-0 ${
                    activeImage === imgUrl
                      ? 'border-[#e5b33d]'
                      : 'border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${product.name} view ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>

            <div className="flex-1 aspect-[4/3] bg-slate-100 rounded-xl overflow-hidden border border-slate-200">
              <img
                src={activeImage}
                alt={product.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="lg:col-span-6">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              {product.name}
            </h1>

            <div className="flex items-center gap-2 mt-2 text-sm text-slate-600">
              <div className="flex items-center gap-0.5 text-amber-400">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      star <= Math.round(product.rating)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300'
                    }`}
                  />
                ))}
              </div>
              <span className="font-semibold text-slate-800 tabular-nums">
                {product.rating.toFixed(1)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                Based on {product.reviewCount.toLocaleString('en-IN')} Reviews
              </span>
            </div>

            {/* Price Block */}
            <div className="flex items-baseline gap-3 mt-4 pb-4 border-b border-slate-100">
              <span className="text-3xl font-bold text-slate-900 tabular-nums">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {product.mrp > product.price && (
                <>
                  <span className="text-base text-slate-400 line-through tabular-nums">
                    ₹{product.mrp.toLocaleString('en-IN')}
                  </span>
                  <span className="text-sm font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded tabular-nums">
                    {discountPercent}% OFF
                  </span>
                </>
              )}
            </div>

            {/* Features Checklist */}
            <ul className="space-y-2 mt-4">
              {(product.features && product.features.length > 0
                ? product.features
                : [
                    'Premium Quality Leather',
                    'Perfect Fit for All Cars',
                    'Easy to Install',
                    'Long Lasting',
                  ]
              ).map((feat) => (
                <li key={feat} className="flex items-center gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            {/* Car Fitment Selection */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5 p-4 bg-slate-50 border border-slate-200 rounded-lg">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Select Car Brand
                </label>
                <select
                  value={selectedBrand}
                  onChange={(e) => handleBrandChange(e.target.value)}
                  className="w-full text-sm bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#e5b33d]"
                >
                  {CAR_BRANDS_DATA.map((b) => (
                    <option key={b.name} value={b.name}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Select Car Model
                </label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="w-full text-sm bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#e5b33d]"
                >
                  {brandModels.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quantity Stepper */}
            <div className="flex items-center gap-4 mt-5">
              <span className="text-sm font-semibold text-slate-800">Select Quantity:</span>
              <div className="inline-flex items-center border border-slate-300 rounded-md bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2 text-slate-600 hover:text-slate-900"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-bold text-slate-900 tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  aria-label="Increase quantity"
                  className="p-2 text-slate-600 hover:text-slate-900"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <span className="text-xs text-slate-500 tabular-nums">
                {product.stock > 0 ? `${product.stock} sets in stock` : 'Out of stock'}
              </span>
            </div>

            {/* Primary CTAs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => onAddToCart(product, quantity, selectedBrand, selectedModel)}
                className="py-3 px-5 bg-[#e5b33d] hover:bg-[#d4a12a] disabled:bg-slate-200 text-[#111317] font-bold text-sm rounded-md flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => onBuyNow(product, quantity, selectedBrand, selectedModel)}
                className="py-3 px-5 bg-[#15181e] hover:bg-black disabled:bg-slate-300 text-white font-bold text-sm rounded-md flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <Zap className="w-4 h-4 text-[#e5b33d]" />
                <span>Buy Now</span>
              </button>
            </div>

            {/* Wishlist & Share */}
            <div className="flex items-center gap-6 mt-5 text-sm text-slate-600">
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                className="inline-flex items-center gap-1.5 hover:text-rose-600 transition-colors"
              >
                <Heart
                  className={`w-4 h-4 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`}
                />
                <span>{isWishlisted ? 'Wishlisted' : 'Add to Wishlist'}</span>
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 hover:text-slate-900 transition-colors"
              >
                <Share2 className="w-4 h-4" />
                <span>{shareCopied ? 'Link Copied' : 'Share'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Description / Specifications / Reviews Tabs */}
        <div className="mt-10 pt-6 border-t border-slate-200">
          <div className="flex items-center gap-6 border-b border-slate-200">
            <button
              type="button"
              onClick={() => setActiveTab('description')}
              className={`pb-3 text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'description'
                  ? 'border-[#e5b33d] text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Description
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('specs')}
              className={`pb-3 text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'specs'
                  ? 'border-[#e5b33d] text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Specifications
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('reviews')}
              className={`pb-3 text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'reviews'
                  ? 'border-[#e5b33d] text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Reviews ({product.reviewCount.toLocaleString('en-IN')})
            </button>
          </div>

          <div className="pt-5">
            {activeTab === 'description' && (
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-4xl">
                {product.description}
              </p>
            )}

            {activeTab === 'specs' && (
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl text-sm">
                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                  <dt className="text-xs text-slate-500">Material</dt>
                  <dd className="font-semibold text-slate-900 mt-0.5">{product.material}</dd>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                  <dt className="text-xs text-slate-500">Warranty</dt>
                  <dd className="font-semibold text-slate-900 mt-0.5">{product.warranty}</dd>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                  <dt className="text-xs text-slate-500">Color Finish</dt>
                  <dd className="font-semibold text-slate-900 mt-0.5">{product.color}</dd>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                  <dt className="text-xs text-slate-500">Compatible Brands</dt>
                  <dd className="font-semibold text-slate-900 mt-0.5">
                    {product.carBrands.join(', ')}
                  </dd>
                </div>
              </dl>
            )}

            {activeTab === 'reviews' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7 space-y-4">
                  {productReviews.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      Be the first verified customer to review this seat cover design.
                    </p>
                  ) : (
                    productReviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="p-4 border border-slate-200 rounded-lg bg-slate-50/70"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-sm text-slate-900">
                            {rev.authorName}
                          </span>
                          <span className="text-xs text-slate-500">{rev.carModel}</span>
                        </div>
                        <div className="flex items-center gap-0.5 my-1 text-amber-400">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-3.5 h-3.5 ${
                                s <= rev.rating ? 'fill-amber-400' : 'text-slate-300'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-sm text-slate-700 mt-1">{rev.comment}</p>
                      </div>
                    ))
                  )}
                </div>

                <form
                  onSubmit={handleReviewSubmit}
                  className="lg:col-span-5 p-5 border border-slate-200 rounded-lg bg-slate-50 space-y-3"
                >
                  <h3 className="font-display font-bold text-base text-slate-900">
                    Write a Customer Review
                  </h3>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Your Rating
                    </label>
                    <select
                      value={reviewRating}
                      onChange={(e) => setReviewRating(Number(e.target.value))}
                      className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 bg-white"
                    >
                      <option value={5}>5 Stars — Excellent Fit</option>
                      <option value={4}>4 Stars — Very Good</option>
                      <option value={3}>3 Stars — Good</option>
                      <option value={2}>2 Stars — Fair</option>
                      <option value={1}>1 Star — Needs Improvement</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Car Model Installed In
                    </label>
                    <input
                      type="text"
                      value={reviewCarModel}
                      onChange={(e) => setReviewCarModel(e.target.value)}
                      placeholder={`${selectedBrand} ${selectedModel}`}
                      className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Review Comment
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Share how the fitment, stitching, and comfort feel..."
                      className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 bg-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="w-full py-2.5 bg-[#16191f] hover:bg-black text-white text-sm font-semibold rounded-md transition-colors"
                  >
                    {user
                      ? submittingReview
                        ? 'Submitting...'
                        : 'Submit Review'
                      : 'Sign in with Google to Review'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Perfect Fit for All Car Models Banner (Matches Screenshot Screen 3 bottom) */}
      <div className="mt-8 rounded-xl overflow-hidden bg-[#12151a] text-white border border-slate-800 grid grid-cols-1 md:grid-cols-12 items-center">
        <div className="md:col-span-6 p-7 sm:p-10">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Perfect Fit for All Car Models
          </h2>
          <p className="text-sm text-slate-300 mt-2">
            Laser-measured patterns for over 120+ Indian hatchbacks, sedans, and SUVs with airbag-compatible side stitching.
          </p>
        </div>
        <div className="md:col-span-6 h-48 md:h-56">
          <img
            src={SEDAN_BANNER_IMAGE}
            alt="Perfect Fit for All Car Models"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  );
};
