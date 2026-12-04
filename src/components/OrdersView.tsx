import React from 'react';
import { Package, Truck, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { User } from 'firebase/auth';
import { Order, OrderStatus, PageView } from '../types';

interface OrdersViewProps {
  orders: Order[];
  user: User | null;
  onLogin: () => void;
  onCancelOrder: (orderId: string) => Promise<void>;
  onNavigate: (page: PageView) => void;
}

const STEPS: OrderStatus[] = ['Pending', 'Confirmed', 'Packed', 'Shipped', 'Delivered'];

function getStepIndex(status: OrderStatus): number {
  if (status === 'Out for Delivery') return 3;
  const idx = STEPS.indexOf(status);
  return idx === -1 ? 0 : idx;
}

export const OrdersView: React.FC<OrdersViewProps> = ({
  orders,
  user,
  onLogin,
  onCancelOrder,
  onNavigate,
}) => {
  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 text-center">
        <div className="bg-white border border-slate-200 rounded-xl p-10">
          <Package className="w-12 h-12 text-[#b68216] mx-auto mb-3" />
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Track Your Roma India Orders
          </h1>
          <p className="text-sm text-slate-600 mt-2">
            Sign in with your Google account to view live order updates, courier tracking IDs, and past bookings.
          </p>
          <button
            type="button"
            onClick={onLogin}
            className="mt-6 px-6 py-2.5 bg-[#e5b33d] hover:bg-[#d4a12a] text-[#111317] font-bold text-sm rounded-md"
          >
            Login / Register with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            My Orders & Bookings
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Live fulfillment tracking directly from our factory dispatch
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('shop')}
          className="px-4 py-2 bg-[#16191f] text-white text-xs font-semibold rounded-md hover:bg-black"
        >
          Shop More Covers
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h2 className="font-display text-lg font-bold text-slate-900">No orders placed yet</h2>
          <p className="text-sm text-slate-500 mt-1">
            Browse our custom seat cover collection and book your first set.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="mt-5 px-5 py-2.5 bg-[#e5b33d] text-[#111317] font-bold text-sm rounded-md"
          >
            Explore Catalog
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const isCancelled = order.status === 'Cancelled';
            const currentStep = getStepIndex(order.status);
            const canCancel = order.status === 'Pending' || order.status === 'Confirmed';

            return (
              <article
                key={order.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
              >
                {/* Order Header */}
                <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex flex-wrap items-center gap-4">
                    <div>
                      <span className="text-slate-500">Order ID: </span>
                      <span className="font-mono font-bold text-slate-900">
                        {order.orderNumber}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500">Car: </span>
                      <span className="font-semibold text-slate-900">
                        {order.carBrand} {order.carModel} {order.carYear ? `(${order.carYear})` : ''}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500">Payment: </span>
                      <span className="font-semibold text-slate-900">
                        {order.paymentMethod} ({order.paymentStatus})
                      </span>
                    </div>
                  </div>
                  <div className="font-bold text-sm text-slate-900 tabular-nums">
                    Total: ₹{order.totalAmount.toLocaleString('en-IN')}
                  </div>
                </div>

                {/* Items + Tracking Stepper */}
                <div className="p-5 space-y-5">
                  <div className="space-y-3">
                    {order.items.map((item, idx) => (
                      <div key={`${item.productId}-${idx}`} className="flex items-center gap-4">
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-16 h-16 rounded-md object-cover bg-slate-100 border border-slate-200 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="font-display font-bold text-sm text-slate-900 truncate">
                            {item.name}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            Color: {item.color} · Qty: {item.quantity}
                          </div>
                        </div>
                        <div className="text-sm font-bold text-slate-900 tabular-nums">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Visual Flipkart-style Tracking Bar */}
                  {isCancelled ? (
                    <div className="flex items-center gap-2 text-sm font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-4 py-3">
                      <XCircle className="w-4 h-4 shrink-0" />
                      <span>This booking was cancelled.</span>
                    </div>
                  ) : (
                    <div className="pt-3 border-t border-slate-100">
                      <div className="flex items-center justify-between text-xs font-semibold mb-3">
                        <span className="text-slate-700 flex items-center gap-1.5">
                          <Truck className="w-4 h-4 text-[#b68216]" />
                          <span>Status: {order.status}</span>
                        </span>
                        {order.trackingId && (
                          <span className="font-mono text-slate-600">
                            {order.courierName || 'Courier'}: {order.trackingId}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-5 gap-2">
                        {STEPS.map((step, index) => {
                          const completed = index <= currentStep;
                          return (
                            <div key={step} className="flex flex-col items-center text-center">
                              <div
                                className={`w-full h-1.5 rounded-full mb-2 ${
                                  completed ? 'bg-emerald-600' : 'bg-slate-200'
                                }`}
                              />
                              <span
                                className={`text-[11px] font-medium ${
                                  completed ? 'text-emerald-800 font-semibold' : 'text-slate-400'
                                }`}
                              >
                                {step}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Shipping Footer & Cancel Action */}
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                    <div>
                      Delivering to: <span className="font-semibold text-slate-800">{order.customerName}</span>, {order.shippingAddress}, {order.city}, {order.state} - {order.pincode}
                    </div>

                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => onCancelOrder(order.id)}
                        className="text-rose-700 hover:text-rose-900 font-semibold inline-flex items-center gap-1 border border-rose-200 bg-rose-50 px-3 py-1.5 rounded-md"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>Cancel Order</span>
                      </button>
                    )}
                    {order.status === 'Delivered' && (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                        <CheckCircle2 className="w-4 h-4" />
                        Delivered Successfully
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
