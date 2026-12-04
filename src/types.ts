export type PageView =
  | 'home'
  | 'shop'
  | 'car-models'
  | 'premium'
  | 'product'
  | 'factory'
  | 'reviews'
  | 'contact'
  | 'orders'
  | 'wishlist'
  | 'admin';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Packed'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod = 'COD' | 'UPI' | 'CARD';
export type PaymentStatus = 'Pending' | 'Paid' | 'Refunded';

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: string;
  color: string;
  price: number;
  mrp: number;
  stock: number;
  rating: number;
  reviewCount: number;
  imageUrl: string;
  galleryUrls?: string[];
  carBrands: string[];
  features?: string[];
  material: string;
  warranty: string;
  description: string;
  featured: boolean;
  isActive: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  mrp: number;
  imageUrl: string;
  color: string;
  carBrand: string;
  carModel: string;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  mrp: number;
  quantity: number;
  imageUrl: string;
  color: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  state: string;
  pincode: string;
  carBrand: string;
  carModel: string;
  carYear?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  items: OrderItem[];
  itemCount: number;
  subtotal: number;
  discount: number;
  shippingFee: number;
  totalAmount: number;
  trackingId?: string;
  courierName?: string;
  adminNote?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Review {
  id: string;
  userId: string;
  productId: string;
  productName: string;
  authorName: string;
  carModel?: string;
  rating: number;
  comment: string;
  verified: boolean;
  createdAt?: unknown;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
  status: 'New' | 'In Progress' | 'Resolved';
  createdAt?: unknown;
}

export interface StoreConfig {
  brandName: string;
  tagline: string;
  customDomain: string;
  heroTitle: string;
  heroSubtitle: string;
  supportPhone: string;
  supportEmail: string;
  factoryAddress: string;
  freeShippingThreshold: number;
  announcementText?: string;
  updatedAt?: unknown;
}

export interface UserPrivateProfile {
  userId: string;
  displayName?: string;
  email?: string;
  phone?: string;
  defaultAddress?: string;
  city?: string;
  state?: string;
  pincode?: string;
  wishlistIds?: string[];
  updatedAt?: unknown;
}
