import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  MapPin,
  ShieldCheck,
  Smartphone,
  Truck,
  UserCheck,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  CartItem,
  PaymentMethod,
  StoreConfig,
  UserPrivateProfile,
} from '../types';
import { CAR_BRANDS_DATA } from '../data/seedData';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  user: User | null;
  profile: UserPrivateProfile | null;
  storeConfig: StoreConfig;
  onLogin: () => Promise<void>;
  onPlaceOrder: (orderPayload: {
    customerName: string;
    customerPhone: string;
    shippingAddress: string;
    city: string;
    state: string;
    pincode: string;
    carBrand: string;
    carModel: string;
    carYear: string;
    paymentMethod: PaymentMethod;
  }) => Promise<string>;
  onViewOrders: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  items,
  user,
  profile,
  storeConfig,
  onLogin,
  onPlaceOrder,
  onViewOrders,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [carBrand, setCarBrand] = useState(items[0]?.carBrand || CAR_BRANDS_DATA[0].name);
  const [carModel, setCarModel] = useState(items[0]?.carModel || CAR_BRANDS_DATA[0].models[0]);
  const [carYear, setCarYear] = useState('2024');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [placing, setPlacing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrderNo, setConfirmedOrderNo] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setConfirmedOrderNo(null);
      setErrorMsg('');
      if (user?.displayName && !customerName) setCustomerName(user.displayName);
      if (profile?.phone && !customerPhone) setCustomerPhone(profile.phone);
      if (profile?.defaultAddress && !shippingAddress) setShippingAddress(profile.defaultAddress);
      if (profile?.city && !city) setCity(profile.city);
      if (profile?.state && !state) setState(profile.state);
      if (profile?.pincode && !pincode) setPincode(profile.pincode);
      if (items[0]?.carBrand) setCarBrand(items[0].carBrand);
      if (items[0]?.carModel) setCarModel(items[0].carModel);
    }
  }, [isOpen, user, profile, items]);

  if (!isOpen) return null;

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const mrpTotal = items.reduce((s, i) => s + i.mrp * i.quantity, 0);
  const discount = Math.max(0, mrpTotal - subtotal);
  const shippingFee = subtotal >= storeConfig.freeShippingThreshold ? 0 : 149;
  const totalAmount = subtotal + shippingFee;

  const modelsForBrand =
    CAR_BRANDS_DATA.find((b) => b.name === carBrand)?.models || ['Custom Model'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!user) {
      await onLogin();
      return;
    }
    setPlacing(true);
    try {
      const orderNumber = await onPlaceOrder({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        shippingAddress: shippingAddress.trim(),
        city: city.trim(),
        state: state.trim(),
        pincode: pincode.trim(),
        carBrand,
        carModel: carModel.trim(),
        carYear: carYear.trim(),
        paymentMethod,
      });
      setConfirmedOrderNo(orderNumber);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to place order. Please check your details.');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#f6f7f9] w-full max-w-4xl rounded-xl overflow-hidden shadow-2xl my-6">
        {/* Header */}
        <div className="bg-[#0d0f12] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#e5b33d]" />
            <h2 className="font-display font-bold text-lg">
              {storeConfig.brandName} Express Checkout
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="p-1 text-slate-300 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmedOrderNo ? (
          /* Order Confirmed Receipt */
          <div className="p-8 sm:p-10 bg-white text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h3 className="font-display text-2xl font-bold text-slate-900">
              Order #{confirmedOrderNo} Confirmed!
            </h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Your custom-fit seat cover booking for{' '}
              <span className="font-semibold text-slate-900">
                {carBrand} {carModel}
              </span>{' '}
              is received and sent to our New Delhi dispatch hub.
            </p>
            <div className="inline-block bg-slate-50 border border-slate-200 rounded-lg px-6 py-3 text-sm">
              <span className="text-slate-500">Total Payable ({paymentMethod}): </span>
              <span className="font-bold text-slate-900 tabular-nums">
                ₹{totalAmount.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="pt-4 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onViewOrders();
                }}
                className="px-6 py-2.5 bg-[#15181e] text-white font-semibold text-sm rounded-md hover:bg-black"
              >
                Track My Order
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 border border-slate-300 text-slate-700 font-semibold text-sm rounded-md hover:bg-slate-50"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-5 p-5 sm:p-6 max-h-[82vh] overflow-y-auto">
            {/* Left Checkout Steps */}
            <div className="lg:col-span-8 space-y-4">
              {/* Step 1: Login */}
              <div className="bg-white border border-slate-200 rounded-lg p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded bg-slate-100 text-slate-800 font-bold text-xs flex items-center justify-center">
                    1
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-500">LOGIN ACCOUNT</div>
                    {user ? (
                      <div className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                        <UserCheck className="w-4 h-4 text-emerald-600" />
                        <span>
                          {user.displayName} ({user.email})
                        </span>
                      </div>
                    ) : (
                      <div className="text-sm text-slate-600">
                        Sign in with Google to link your order & live tracking
                      </div>
                    )}
                  </div>
                </div>
                {!user && (
                  <button
                    type="button"
                    onClick={onLogin}
                    className="px-4 py-2 bg-[#e5b33d] text-[#111317] font-bold text-xs rounded-md whitespace-nowrap"
                  >
                    Sign in with Google
                  </button>
                )}
              </div>

              {/* Step 2: Delivery Address & Car Fitment */}
              <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
                <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
                  <div className="w-7 h-7 rounded bg-slate-100 text-slate-800 font-bold text-xs flex items-center justify-center">
                    2
                  </div>
                  <h3 className="font-display font-bold text-sm text-slate-900 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#b68216]" />
                    <span>Delivery Address & Vehicle Fitment</span>
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Rohit Sharma"
                      className="w-full text-sm border border-slate-300 rounded-md px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      10-Digit Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      minLength={8}
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="9876543210"
                      className="w-full text-sm border border-slate-300 rounded-md px-3 py-2"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    House No, Street, Area / Landmark *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={8}
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="B-42, Sector 18, Near Metro Station"
                    className="w-full text-sm border border-slate-300 rounded-md px-3 py-2"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      City *
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="New Delhi"
                      className="w-full text-sm border border-slate-300 rounded-md px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      State *
                    </label>
                    <input
                      type="text"
                      required
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      placeholder="Delhi"
                      className="w-full text-sm border border-slate-300 rounded-md px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Pincode *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={5}
                      maxLength={10}
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      placeholder="110001"
                      className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Car Brand *
                    </label>
                    <select
                      value={carBrand}
                      onChange={(e) => {
                        const nextBrand = e.target.value;
                        setCarBrand(nextBrand);
                        const models =
                          CAR_BRANDS_DATA.find((b) => b.name === nextBrand)?.models || ['Standard'];
                        setCarModel(models[0]);
                      }}
                      className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 bg-white"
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
                      Car Model *
                    </label>
                    <select
                      value={carModel}
                      onChange={(e) => setCarModel(e.target.value)}
                      className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 bg-white"
                    >
                      {modelsForBrand.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Model Year
                    </label>
                    <input
                      type="text"
                      value={carYear}
                      onChange={(e) => setCarYear(e.target.value)}
                      placeholder="2024"
                      className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 tabular-nums"
                    />
                  </div>
                </div>
              </div>

              {/* Step 3: Payment Method */}
              <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
                <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
                  <div className="w-7 h-7 rounded bg-slate-100 text-slate-800 font-bold text-xs flex items-center justify-center">
                    3
                  </div>
                  <h3 className="font-display font-bold text-sm text-slate-900">
                    Payment Options
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label
                    className={`border rounded-lg p-3.5 cursor-pointer flex items-center gap-2.5 text-sm ${
                      paymentMethod === 'COD'
                        ? 'border-[#e5b33d] bg-amber-50/40 font-semibold'
                        : 'border-slate-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'COD'}
                      onChange={() => setPaymentMethod('COD')}
                      className="accent-[#d4a12a]"
                    />
                    <Truck className="w-4 h-4 text-[#b68216]" />
                    <span>Cash on Delivery</span>
                  </label>
                  <label
                    className={`border rounded-lg p-3.5 cursor-pointer flex items-center gap-2.5 text-sm ${
                      paymentMethod === 'UPI'
                        ? 'border-[#e5b33d] bg-amber-50/40 font-semibold'
                        : 'border-slate-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'UPI'}
                      onChange={() => setPaymentMethod('UPI')}
                      className="accent-[#d4a12a]"
                    />
                    <Smartphone className="w-4 h-4 text-[#b68216]" />
                    <span>UPI Booking</span>
                  </label>
                  <label
                    className={`border rounded-lg p-3.5 cursor-pointer flex items-center gap-2.5 text-sm ${
                      paymentMethod === 'CARD'
                        ? 'border-[#e5b33d] bg-amber-50/40 font-semibold'
                        : 'border-slate-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'CARD'}
                      onChange={() => setPaymentMethod('CARD')}
                      className="accent-[#d4a12a]"
                    />
                    <CreditCard className="w-4 h-4 text-[#b68216]" />
                    <span>Card / NetBanking</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Right Price Summary */}
            <div className="lg:col-span-4">
              <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4 sticky top-0">
                <h3 className="font-display font-bold text-sm text-slate-500 uppercase tracking-wider pb-2 border-b border-slate-100">
                  Price Details
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-slate-700">
                    <span>
                      Price ({items.reduce((s, i) => s + i.quantity, 0)} items)
                    </span>
                    <span className="tabular-nums">₹{mrpTotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount</span>
                    <span className="tabular-nums">-₹{discount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-slate-700">
                    <span>Delivery Charges</span>
                    <span className="tabular-nums">
                      {shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-base text-slate-900 pt-3 border-t border-slate-200">
                    <span>Total Amount</span>
                    <span className="tabular-nums">₹{totalAmount.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {errorMsg && (
                  <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded p-2.5">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={placing}
                  className="w-full py-3 bg-[#e5b33d] hover:bg-[#d4a12a] text-[#111317] font-bold text-sm rounded-md transition-colors"
                >
                  {!user
                    ? 'Sign in with Google to Place Order'
                    : placing
                    ? 'Confirming Booking...'
                    : 'Confirm & Place Order'}
                </button>
                <p className="text-[11px] text-slate-500 text-center">
                  100% genuine Roma India fitment warranty · Pan-India tracked shipping
                </p>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
