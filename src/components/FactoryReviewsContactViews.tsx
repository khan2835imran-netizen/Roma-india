import React, { useState } from 'react';
import {
  Building2,
  Users,
  ShieldCheck,
  Star,
  Phone,
  Mail,
  MapPin,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { PageView, Product, Review, StoreConfig } from '../types';
import {
  CAR_BRANDS_DATA,
  HERO_BANNER_IMAGE,
  IMG_CLASSIC_BLACK,
  IMG_LUXURY_BEIGE,
  IMG_PREMIUM_GREY,
  IMG_SPORTY_RED,
  SEDAN_BANNER_IMAGE,
} from '../data/seedData';
import { CarBrandEmblem } from './CarBrandEmblem';
import { ProductCard } from './ProductCard';

export const OurFactoryView: React.FC<{ storeConfig: StoreConfig; onNavigate: (p: PageView) => void }> = ({
  storeConfig,
  onNavigate,
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {/* Hero Banner */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch bg-gradient-to-r from-[#eef2f6] to-[#dde5ee]">
          <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-center">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
              Our Factory
            </h1>
            <p className="text-base text-[#b68216] font-semibold mt-1">
              Where Quality is Crafted
            </p>
            <p className="text-sm text-slate-600 mt-4 leading-relaxed">
              {storeConfig.brandName} is a leading manufacturer of premium car seat covers in India. With advanced CNC laser cutting, automated multi-needle quilting, and a skilled upholstery workforce, we ensure OEM-grade perfection on every single seat set.
            </p>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="inline-flex items-center gap-2 bg-[#14171d] text-white text-sm font-semibold px-5 py-2.5 rounded-md hover:bg-black transition-colors"
              >
                <span>Explore Factory Direct Covers</span>
                <ArrowRight className="w-4 h-4 text-[#e5b33d]" />
              </button>
            </div>
          </div>
          <div className="lg:col-span-7 min-h-[260px]">
            <img
              src={SEDAN_BANNER_IMAGE}
              alt="Roma India Manufacturing Facility"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* 3 Craftsmanship Pillars matching Screenshot Screen 4 */}
        <div className="p-6 sm:p-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="border border-slate-200 rounded-lg p-6 text-center bg-slate-50/70">
              <Building2 className="w-8 h-8 text-slate-800 mx-auto mb-3" />
              <h3 className="font-display font-bold text-base text-slate-900">
                Modern Infrastructure
              </h3>
              <p className="text-xs text-slate-600 mt-1.5">
                35,000 sq. ft. New Delhi plant with automated CAD pattern cutting and lamination lines.
              </p>
            </div>
            <div className="border border-slate-200 rounded-lg p-6 text-center bg-slate-50/70">
              <Users className="w-8 h-8 text-slate-800 mx-auto mb-3" />
              <h3 className="font-display font-bold text-base text-slate-900">
                Skilled Team
              </h3>
              <p className="text-xs text-slate-600 mt-1.5">
                120+ master pattern makers and double-stitch craftsmen ensuring wrinkle-free bucket fitment.
              </p>
            </div>
            <div className="border border-slate-200 rounded-lg p-6 text-center bg-slate-50/70">
              <ShieldCheck className="w-8 h-8 text-slate-800 mx-auto mb-3" />
              <h3 className="font-display font-bold text-base text-slate-900">
                Quality Control
              </h3>
              <p className="text-xs text-slate-600 mt-1.5">
                Every cover set undergoes 14-point seam tension, zipper durability, and colorfast inspection.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
            {[
              { img: IMG_CLASSIC_BLACK, caption: 'Precision Quilting' },
              { img: IMG_LUXURY_BEIGE, caption: 'Soft Foam Lamination' },
              { img: IMG_SPORTY_RED, caption: 'Bolster Contouring' },
              { img: IMG_PREMIUM_GREY, caption: 'Final Inspection' },
            ].map((item) => (
              <div key={item.caption} className="rounded-lg overflow-hidden border border-slate-200">
                <div className="aspect-[4/3]">
                  <img
                    src={item.img}
                    alt={item.caption}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="px-3 py-2 text-xs font-semibold text-slate-700 bg-white">
                  {item.caption}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const CustomerReviewsView: React.FC<{
  reviews: Review[];
  products: Product[];
  user: User | null;
  onLogin: () => void;
  onSubmitReview: (data: {
    productId: string;
    productName: string;
    rating: number;
    carModel: string;
    comment: string;
  }) => Promise<void>;
}> = ({ reviews, products, user, onLogin, onSubmitReview }) => {
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || 'classic-black-diamond');
  const [rating, setRating] = useState(5);
  const [carModel, setCarModel] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState(false);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : '4.6';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onLogin();
      return;
    }
    const prod = products.find((p) => p.id === selectedProductId) || products[0];
    if (!prod || comment.trim().length < 5) return;
    setSubmitting(true);
    try {
      await onSubmitReview({
        productId: prod.id,
        productName: prod.name,
        rating,
        carModel: carModel.trim() || 'Indian Passenger Car',
        comment: comment.trim(),
      });
      setComment('');
      setCarModel('');
      setSubmittedMsg(true);
      setTimeout(() => setSubmittedMsg(false), 3000);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="text-center mb-8">
        <h1 className="font-display text-3xl font-bold text-slate-900">
          Customer Reviews
        </h1>
        <p className="text-sm text-slate-500 mt-1">What Our Customers Say</p>
      </div>

      {/* Matches Screenshot Screen 5 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Score Card */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
            <div className="text-5xl font-bold text-slate-900 tabular-nums">{avgRating}</div>
            <div className="text-sm text-slate-500 mt-1">out of 5</div>
            <div className="flex items-center justify-center gap-1 mt-3 text-amber-400">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className="w-6 h-6 fill-amber-400" />
              ))}
            </div>
            <div className="text-xs text-slate-600 mt-3">
              Based on <span className="font-semibold text-blue-700 tabular-nums">25,000+</span> Reviews
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-3"
          >
            <h2 className="font-display font-bold text-base text-slate-900">
              Share Your Experience
            </h2>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Seat Cover Design
              </label>
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 bg-white"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Rating
                </label>
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 bg-white"
                >
                  <option value={5}>5 Stars</option>
                  <option value={4}>4 Stars</option>
                  <option value={3}>3 Stars</option>
                  <option value={2}>2 Stars</option>
                  <option value={1}>1 Star</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Car Model
                </label>
                <input
                  type="text"
                  value={carModel}
                  onChange={(e) => setCarModel(e.target.value)}
                  placeholder="e.g. Swift 2024"
                  className="w-full text-sm border border-slate-300 rounded-md px-3 py-2"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Your Review
              </label>
              <textarea
                rows={3}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell other car owners about fitment and finish..."
                className="w-full text-sm border border-slate-300 rounded-md px-3 py-2"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 bg-[#e5b33d] hover:bg-[#d4a12a] text-[#111317] font-bold text-sm rounded-md transition-colors"
            >
              {user ? (submitting ? 'Submitting...' : 'Post Review') : 'Sign in to Post Review'}
            </button>
            {submittedMsg && (
              <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                Thank you! Your review is live.
              </p>
            )}
          </form>
        </div>

        {/* Right Review List */}
        <div className="lg:col-span-8 space-y-4">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-4"
            >
              <div className="w-11 h-11 rounded-full bg-[#15181e] text-[#e5b33d] font-bold flex items-center justify-center shrink-0 text-sm">
                {rev.authorName
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display font-bold text-base text-slate-900">
                      {rev.authorName}
                    </h3>
                    <div className="text-xs text-slate-500">
                      {rev.productName} {rev.carModel ? `· ${rev.carModel}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-4 h-4 ${
                          s <= rev.rating ? 'fill-amber-400' : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-slate-700 mt-2 leading-relaxed">{rev.comment}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ContactUsView: React.FC<{
  storeConfig: StoreConfig;
  onSubmitInquiry: (data: { name: string; email: string; phone: string; message: string }) => Promise<void>;
}> = ({ storeConfig, onSubmitInquiry }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await onSubmitInquiry({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        message: message.trim(),
      });
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
      setSent(true);
      setTimeout(() => setSent(false), 4000);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Dark Banner matching Screenshot Screen 6 */}
      <div className="relative rounded-xl overflow-hidden bg-[#111419] text-white mb-8 min-h-[150px] flex items-center">
        <img
          src={HERO_BANNER_IMAGE}
          alt="Contact Roma India"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="relative z-10 px-8 py-8">
          <h1 className="font-display text-3xl font-bold text-white">Contact Us</h1>
          <p className="text-sm text-[#e5b33d] mt-1">We'd Love to Hear From You</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Contact Details */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 sm:p-7 space-y-5">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Our Contact Details
          </h2>
          <div className="space-y-4 text-sm text-slate-700">
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#b68216] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs text-slate-500">Customer & Dealer Desk</div>
                <div className="font-semibold text-slate-900 tabular-nums">
                  {storeConfig.supportPhone}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#b68216] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs text-slate-500">Support Email</div>
                <div className="font-semibold text-slate-900">{storeConfig.supportEmail}</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#b68216] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs text-slate-500">Factory & Dispatch Hub</div>
                <div className="font-semibold text-slate-900">
                  {storeConfig.factoryAddress}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <div className="text-xs font-semibold text-slate-500 mb-2">
              Official Storefront Domain
            </div>
            <div className="font-mono text-sm font-semibold text-slate-900 bg-slate-50 border border-slate-200 rounded-md px-3 py-2">
              https://{storeConfig.customDomain}
            </div>
          </div>
        </div>

        {/* Right Send Us a Message Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-7 space-y-4"
        >
          <h2 className="font-display text-xl font-bold text-slate-900">
            Send Us a Message
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Your Name
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Rajesh Verma"
                className="w-full text-sm border border-slate-300 rounded-md px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#e5b33d]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Your Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full text-sm border border-slate-300 rounded-md px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#e5b33d]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Mobile Number (Optional)
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98XXXXXXXX"
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#e5b33d]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Your Message (Car model, bulk inquiry, or order help)
            </label>
            <textarea
              rows={4}
              required
              minLength={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your inquiry..."
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#e5b33d]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center gap-2 bg-[#e5b33d] hover:bg-[#d4a12a] text-[#111317] font-bold text-sm px-6 py-2.5 rounded-md transition-colors"
            >
              <span>{sending ? 'Sending...' : 'Send Message'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            {sent && (
              <span className="text-sm font-semibold text-emerald-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Message received! Our New Delhi team will reply shortly.
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export const CarModelsView: React.FC<{
  onSelectBrand: (brand: string) => void;
}> = ({ onSelectBrand }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          Shop by Car Brand & Model
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Select your vehicle make to browse laser-measured custom-fit seat covers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {CAR_BRANDS_DATA.map((brand) => (
          <div
            key={brand.name}
            className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {brand.name}
                </h2>
                <CarBrandEmblem brand={brand.name} className="w-12 h-8" />
              </div>
              <p className="text-xs text-slate-500 mt-3">Supported Popular Models:</p>
              <p className="text-sm text-slate-800 font-medium mt-1 leading-relaxed">
                {brand.models.join(' · ')}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSelectBrand(brand.name)}
              className="w-full py-2.5 bg-[#16191f] hover:bg-black text-white text-xs font-semibold rounded-md flex items-center justify-center gap-2 transition-colors"
            >
              <span>Browse {brand.name} Covers</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#e5b33d]" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export const WishlistView: React.FC<{
  products: Product[];
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onNavigate: (page: PageView) => void;
}> = ({
  products,
  wishlistIds,
  onToggleWishlist,
  onSelectProduct,
  onAddToCart,
  onNavigate,
}) => {
  const wishlisted = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mb-6">
        Your Wishlist ({wishlisted.length})
      </h1>

      {wishlisted.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <p className="font-display text-lg font-bold text-slate-900">
            Your wishlist is currently empty
          </p>
          <p className="text-sm text-slate-500 mt-1">
            Tap the heart icon on any seat cover design to save it here.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="mt-5 px-5 py-2.5 bg-[#e5b33d] text-[#111317] font-bold text-sm rounded-md"
          >
            Browse Seat Covers
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {wishlisted.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={true}
              onToggleWishlist={onToggleWishlist}
              onSelectProduct={onSelectProduct}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      )}
    </div>
  );
};
