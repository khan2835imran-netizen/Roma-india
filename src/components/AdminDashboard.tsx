import React, { useMemo, useState } from 'react';
import {
  Plus,
  PackageCheck,
  ShoppingBag,
  Globe,
  MessageSquare,
  BarChart3,
  Upload,
  Pencil,
  Trash2,
  CheckCircle2,
  Eye,
  EyeOff,
  Search,
  Database,
  ShieldAlert,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  Inquiry,
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
  Review,
  StoreConfig,
} from '../types';
import {
  CAR_BRANDS_DATA,
  COLOR_OPTIONS,
  HERO_BANNER_IMAGE,
  IMG_CLASSIC_BLACK,
  IMG_LUXURY_BEIGE,
  IMG_PREMIUM_GREY,
  IMG_SPORTY_RED,
} from '../data/seedData';

interface AdminDashboardProps {
  user: User | null;
  isAdmin: boolean;
  products: Product[];
  hasFirestoreProducts: boolean;
  orders: Order[];
  inquiries: Inquiry[];
  reviews: Review[];
  storeConfig: StoreConfig;
  onLogin: () => void;
  onSeedCatalog: () => Promise<void>;
  onSaveProduct: (product: Omit<Product, 'createdAt' | 'updatedAt'>, isEdit: boolean) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
  onToggleProductActive: (product: Product) => Promise<void>;
  onUpdateOrder: (
    orderId: string,
    updates: {
      status: OrderStatus;
      paymentStatus: PaymentStatus;
      courierName: string;
      trackingId: string;
      adminNote: string;
    }
  ) => Promise<void>;
  onUpdateStoreConfig: (config: Omit<StoreConfig, 'updatedAt'>) => Promise<void>;
  onUpdateInquiryStatus: (id: string, status: 'New' | 'In Progress' | 'Resolved') => Promise<void>;
  onDeleteReview: (id: string) => Promise<void>;
}

type AdminTab = 'overview' | 'catalog' | 'orders' | 'domain' | 'inquiries';

const CATEGORIES = [
  'Diamond Quilted',
  'Napa Leather',
  'Sporty Bucket',
  'Luxury Comfort',
  'Custom Fit',
];

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

const PRESET_IMAGES = [
  { label: 'Classic Black', url: IMG_CLASSIC_BLACK },
  { label: 'Luxury Beige', url: IMG_LUXURY_BEIGE },
  { label: 'Sporty Red', url: IMG_SPORTY_RED },
  { label: 'Premium Grey', url: IMG_PREMIUM_GREY },
  { label: 'Imperial Gold', url: HERO_BANNER_IMAGE },
];

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 900;
        let width = img.width;
        let height = img.height;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.78);
        resolve(compressed);
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  user,
  isAdmin,
  products,
  hasFirestoreProducts,
  orders,
  inquiries,
  reviews,
  storeConfig,
  onLogin,
  onSeedCatalog,
  onSaveProduct,
  onDeleteProduct,
  onToggleProductActive,
  onUpdateOrder,
  onUpdateStoreConfig,
  onUpdateInquiryStatus,
  onDeleteReview,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [seeding, setSeeding] = useState(false);

  // Product Form State
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [pName, setPName] = useState('');
  const [pCategory, setPCategory] = useState(CATEGORIES[0]);
  const [pColor, setPColor] = useState('Black');
  const [pPrice, setPPrice] = useState('2499');
  const [pMrp, setPMrp] = useState('4999');
  const [pStock, setPStock] = useState('40');
  const [pMaterial, setPMaterial] = useState('1.2mm High-Density Napa Leatherette');
  const [pWarranty, setPWarranty] = useState('2 Years Replacement Warranty');
  const [pImageUrl, setPImageUrl] = useState(IMG_CLASSIC_BLACK);
  const [pBrands, setPBrands] = useState<string[]>(['Maruti Suzuki', 'Hyundai', 'Tata']);
  const [pFeaturesText, setPFeaturesText] = useState(
    'Premium Quality Leather\nPerfect Fit for All Cars\nEasy to Install\nLong Lasting'
  );
  const [pDescription, setPDescription] = useState('');
  const [pFeatured, setPFeatured] = useState(true);
  const [pActive, setPActive] = useState(true);
  const [savingProduct, setSavingProduct] = useState(false);
  const [productNotice, setProductNotice] = useState('');

  // Order Management State
  const [orderFilter, setOrderFilter] = useState<string>('All');
  const [orderSearch, setOrderSearch] = useState('');
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [oStatus, setOStatus] = useState<OrderStatus>('Confirmed');
  const [oPayStatus, setOPayStatus] = useState<PaymentStatus>('Pending');
  const [oCourier, setOCourier] = useState('');
  const [oTracking, setOTracking] = useState('');
  const [oNote, setONote] = useState('');
  const [savingOrder, setSavingOrder] = useState(false);

  // Storefront / Domain Config Form State
  const [cfgBrandName, setCfgBrandName] = useState(storeConfig.brandName);
  const [cfgTagline, setCfgTagline] = useState(storeConfig.tagline);
  const [cfgDomain, setCfgDomain] = useState(storeConfig.customDomain);
  const [cfgHeroTitle, setCfgHeroTitle] = useState(storeConfig.heroTitle);
  const [cfgHeroSubtitle, setCfgHeroSubtitle] = useState(storeConfig.heroSubtitle);
  const [cfgAnnouncement, setCfgAnnouncement] = useState(storeConfig.announcementText || '');
  const [cfgPhone, setCfgPhone] = useState(storeConfig.supportPhone);
  const [cfgEmail, setCfgEmail] = useState(storeConfig.supportEmail);
  const [cfgAddress, setCfgAddress] = useState(storeConfig.factoryAddress);
  const [cfgThreshold, setCfgThreshold] = useState(String(storeConfig.freeShippingThreshold));
  const [savingConfig, setSavingConfig] = useState(false);
  const [configSaved, setConfigSaved] = useState(false);

  const metrics = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'Cancelled');
    const totalRevenue = activeOrders.reduce((s, o) => s + o.totalAmount, 0);
    const pendingCount = orders.filter(
      (o) => o.status === 'Pending' || o.status === 'Confirmed'
    ).length;
    const deliveredCount = orders.filter((o) => o.status === 'Delivered').length;
    return {
      totalOrders: orders.length,
      totalRevenue,
      pendingCount,
      deliveredCount,
      liveProducts: products.filter((p) => p.isActive).length,
      openInquiries: inquiries.filter((i) => i.status !== 'Resolved').length,
    };
  }, [orders, products, inquiries]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderFilter !== 'All' && o.status !== orderFilter) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q) ||
        o.carModel.toLowerCase().includes(q)
      );
    });
  }, [orders, orderFilter, orderSearch]);

  if (!user || !isAdmin) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-slate-200 rounded-xl p-10 space-y-4">
          <ShieldAlert className="w-12 h-12 text-[#b68216] mx-auto" />
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Roma India Seller & Admin Hub
          </h1>
          <p className="text-sm text-slate-600">
            {user
              ? `Signed in as ${user.email}. Admin privileges are required to upload designs, update rates, or manage customer bookings.`
              : 'Sign in with your verified Roma India admin Google account to manage seat cover designs, pricing, orders, and storefront domain settings.'}
          </p>
          {!user && (
            <button
              type="button"
              onClick={onLogin}
              className="px-6 py-2.5 bg-[#e5b33d] hover:bg-[#d4a12a] text-[#111317] font-bold text-sm rounded-md"
            >
              Sign in with Google
            </button>
          )}
        </div>
      </div>
    );
  }

  const openNewProductForm = () => {
    setEditingProductId(null);
    setPName('');
    setPCategory(CATEGORIES[0]);
    setPColor('Black');
    setPPrice('2499');
    setPMrp('4999');
    setPStock('40');
    setPMaterial('1.2mm High-Density Napa Leatherette');
    setPWarranty('2 Years Replacement Warranty');
    setPImageUrl(IMG_CLASSIC_BLACK);
    setPBrands(['Maruti Suzuki', 'Hyundai', 'Tata', 'Honda', 'Toyota']);
    setPFeaturesText(
      'Premium Quality Leather\nPerfect Fit for All Cars\nEasy to Install\nLong Lasting'
    );
    setPDescription(
      'Precision CNC-cut automotive seat cover crafted in our New Delhi factory with breathable cushioning and reinforced stitching.'
    );
    setPFeatured(true);
    setPActive(true);
    setShowProductForm(true);
    setActiveTab('catalog');
  };

  const openEditProductForm = (product: Product) => {
    setEditingProductId(product.id);
    setPName(product.name);
    setPCategory(product.category);
    setPColor(product.color);
    setPPrice(String(product.price));
    setPMrp(String(product.mrp));
    setPStock(String(product.stock));
    setPMaterial(product.material);
    setPWarranty(product.warranty);
    setPImageUrl(product.imageUrl);
    setPBrands(product.carBrands);
    setPFeaturesText((product.features || []).join('\n'));
    setPDescription(product.description);
    setPFeatured(product.featured);
    setPActive(product.isActive);
    setShowProductForm(true);
    setActiveTab('catalog');
  };

  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      setPImageUrl(dataUrl);
      setProductNotice('Image uploaded & optimized for fast storefront loading.');
    } catch {
      setProductNotice('Could not process that image file. Please try a JPG or PNG.');
    }
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = Math.max(1, Number(pPrice) || 2499);
    const mrpNum = Math.max(priceNum, Number(pMrp) || priceNum);
    const stockNum = Math.max(0, Number(pStock) || 0);
    const slugBase = pName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'seat-cover';
    const id = editingProductId || `${slugBase}-${Date.now().toString(36)}`;
    const features = pFeaturesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 10);

    setSavingProduct(true);
    setProductNotice('');
    try {
      const existing = products.find((p) => p.id === id);
      await onSaveProduct(
        {
          id,
          name: pName.trim(),
          slug: existing?.slug || id,
          category: pCategory,
          color: pColor,
          price: priceNum,
          mrp: mrpNum,
          stock: stockNum,
          rating: existing?.rating ?? 4.8,
          reviewCount: existing?.reviewCount ?? 120,
          imageUrl: pImageUrl,
          galleryUrls: [pImageUrl],
          carBrands: pBrands.length > 0 ? pBrands : ['Maruti Suzuki'],
          features,
          material: pMaterial.trim(),
          warranty: pWarranty.trim(),
          description: pDescription.trim(),
          featured: pFeatured,
          isActive: pActive,
        },
        Boolean(editingProductId)
      );
      setShowProductForm(false);
      setProductNotice(
        editingProductId
          ? 'Design updated and live on storefront!'
          : 'New seat cover design published live on storefront!'
      );
    } finally {
      setSavingProduct(false);
    }
  };

  const openOrderEditor = (order: Order) => {
    setEditingOrderId(order.id);
    setOStatus(order.status);
    setOPayStatus(order.paymentStatus);
    setOCourier(order.courierName || 'Delhivery Express');
    setOTracking(order.trackingId || '');
    setONote(order.adminNote || '');
  };

  const handleSaveOrderUpdate = async (orderId: string) => {
    setSavingOrder(true);
    try {
      await onUpdateOrder(orderId, {
        status: oStatus,
        paymentStatus: oPayStatus,
        courierName: oCourier.trim(),
        trackingId: oTracking.trim(),
        adminNote: oNote.trim(),
      });
      setEditingOrderId(null);
    } finally {
      setSavingOrder(false);
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    setConfigSaved(false);
    try {
      await onUpdateStoreConfig({
        brandName: cfgBrandName.trim(),
        tagline: cfgTagline.trim(),
        customDomain: cfgDomain.trim(),
        heroTitle: cfgHeroTitle.trim(),
        heroSubtitle: cfgHeroSubtitle.trim(),
        announcementText: cfgAnnouncement.trim(),
        supportPhone: cfgPhone.trim(),
        supportEmail: cfgEmail.trim(),
        factoryAddress: cfgAddress.trim(),
        freeShippingThreshold: Math.max(0, Number(cfgThreshold) || 0),
      });
      setConfigSaved(true);
      setTimeout(() => setConfigSaved(false), 3500);
    } finally {
      setSavingConfig(false);
    }
  };

  const handleSeedClick = async () => {
    setSeeding(true);
    try {
      await onSeedCatalog();
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7">
      {/* Admin Top Header */}
      <div className="bg-[#0d0f12] text-white rounded-xl p-6 mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-[#e5b33d] uppercase tracking-wider">
            Seller Control Center · {storeConfig.customDomain}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
            {storeConfig.brandName} Admin Hub
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {!hasFirestoreProducts && (
            <button
              type="button"
              onClick={handleSeedClick}
              disabled={seeding}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-md border border-white/15"
            >
              <Database className="w-4 h-4 text-[#e5b33d]" />
              <span>{seeding ? 'Syncing Catalog...' : 'Sync Starter Catalog to Database'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={openNewProductForm}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#e5b33d] hover:bg-[#d4a12a] text-[#111317] text-xs font-bold rounded-md"
          >
            <Plus className="w-4 h-4" />
            <span>Upload New Seat Cover</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6 border-b border-slate-200">
        {[
          { id: 'overview', label: 'Overview', icon: BarChart3 },
          { id: 'catalog', label: `Designs & Pricing (${products.length})`, icon: ShoppingBag },
          { id: 'orders', label: `Orders & Bookings (${orders.length})`, icon: PackageCheck },
          { id: 'domain', label: 'Storefront & Domain', icon: Globe },
          { id: 'inquiries', label: `Inquiries & Reviews (${inquiries.length})`, icon: MessageSquare },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as AdminTab)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#15181e] text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-[#e5b33d]' : ''}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="text-xs font-semibold text-slate-500">Total Bookings Revenue</div>
              <div className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                ₹{metrics.totalRevenue.toLocaleString('en-IN')}
              </div>
              <div className="text-xs text-slate-500 mt-1 tabular-nums">
                Across {metrics.totalOrders} total orders
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="text-xs font-semibold text-slate-500">Pending / Active Orders</div>
              <div className="text-2xl font-bold text-amber-600 mt-1 tabular-nums">
                {metrics.pendingCount}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                Ready for dispatch confirmation
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="text-xs font-semibold text-slate-500">Live Seat Cover Designs</div>
              <div className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                {metrics.liveProducts}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                Published on {storeConfig.customDomain}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="text-xs font-semibold text-slate-500">Delivered / Open Inquiries</div>
              <div className="text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
                {metrics.deliveredCount} / {metrics.openInquiries}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                Completed deliveries · Open leads
              </div>
            </div>
          </div>

          {/* Quick Actions + Recent Orders */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <h2 className="font-display font-bold text-base text-slate-900">
                  Recent Customer Orders
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="text-xs font-semibold text-[#b68216] hover:underline"
                >
                  Manage All Orders →
                </button>
              </div>
              {orders.length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">
                  No customer bookings yet. New orders placed on the storefront appear here instantaneously.
                </p>
              ) : (
                <div className="space-y-3">
                  {orders.slice(0, 5).map((order) => (
                    <div
                      key={order.id}
                      className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg border border-slate-200 text-sm"
                    >
                      <div>
                        <div className="font-mono font-bold text-xs text-slate-900">
                          {order.orderNumber} · {order.customerName}
                        </div>
                        <div className="text-xs text-slate-500">
                          {order.carBrand} {order.carModel} · {order.city}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold tabular-nums">
                          ₹{order.totalAmount.toLocaleString('en-IN')}
                        </span>
                        <span className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-100 text-slate-800">
                          {order.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <h2 className="font-display font-bold text-base text-slate-900 pb-3 border-b border-slate-100">
                Storefront Quick Setup
              </h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Live Domain</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {storeConfig.customDomain}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Support Line</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {storeConfig.supportPhone}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Free Shipping Over</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    ₹{storeConfig.freeShippingThreshold.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
              <div className="pt-2 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={openNewProductForm}
                  className="w-full py-2.5 bg-[#e5b33d] hover:bg-[#d4a12a] text-[#111317] font-bold text-xs rounded-md"
                >
                  + Upload New Seat Cover Design
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('domain')}
                  className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs rounded-md"
                >
                  Configure Domain & Branding
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CATALOG & DESIGN UPLOADER */}
      {activeTab === 'catalog' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Seat Cover Designs & Pricing Manager
              </h2>
              <p className="text-sm text-slate-500">
                Upload photos, set selling rates & MRP discounts, and publish live to your storefront.
              </p>
            </div>
            <button
              type="button"
              onClick={openNewProductForm}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#15181e] text-white text-xs font-bold rounded-md hover:bg-black"
            >
              <Plus className="w-4 h-4 text-[#e5b33d]" />
              <span>Add New Design</span>
            </button>
          </div>

          {productNotice && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-lg text-sm font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{productNotice}</span>
            </div>
          )}

          {showProductForm && (
            <form
              onSubmit={handleProductSubmit}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-5 shadow-sm"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="font-display font-bold text-lg text-slate-900">
                  {editingProductId ? 'Edit Seat Cover Design' : 'Upload New Seat Cover Design'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-900"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Image Uploader */}
                <div className="lg:col-span-4 space-y-3">
                  <div className="aspect-[4/3] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                    <img
                      src={pImageUrl}
                      alt="Seat cover preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <label className="w-full py-2.5 px-4 border border-slate-300 rounded-md bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-800 flex items-center justify-center gap-2 cursor-pointer">
                    <Upload className="w-4 h-4 text-[#b68216]" />
                    <span>Upload Photo from Device</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileUpload}
                      className="hidden"
                    />
                  </label>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                      Or Paste Image URL / Pick Studio Preset
                    </label>
                    <input
                      type="text"
                      value={pImageUrl}
                      onChange={(e) => setPImageUrl(e.target.value)}
                      className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-1.5"
                    />
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {PRESET_IMAGES.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setPImageUrl(preset.url)}
                          className="text-[11px] px-2 py-1 rounded border border-slate-200 bg-slate-50 hover:border-[#e5b33d]"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Fields */}
                <div className="lg:col-span-8 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Design Name *
                      </label>
                      <input
                        type="text"
                        required
                        minLength={2}
                        value={pName}
                        onChange={(e) => setPName(e.target.value)}
                        placeholder="e.g. Royal Tan Diamond Stitch Cover"
                        className="w-full text-sm border border-slate-300 rounded-md px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Category *
                      </label>
                      <select
                        value={pCategory}
                        onChange={(e) => setPCategory(e.target.value)}
                        className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 bg-white"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Selling Price (₹) *
                      </label>
                      <input
                        type="number"
                        required
                        min={1}
                        value={pPrice}
                        onChange={(e) => setPPrice(e.target.value)}
                        className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        MRP (₹) *
                      </label>
                      <input
                        type="number"
                        required
                        min={1}
                        value={pMrp}
                        onChange={(e) => setPMrp(e.target.value)}
                        className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Stock Sets *
                      </label>
                      <input
                        type="number"
                        required
                        min={0}
                        value={pStock}
                        onChange={(e) => setPStock(e.target.value)}
                        className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Primary Color *
                      </label>
                      <select
                        value={pColor}
                        onChange={(e) => setPColor(e.target.value)}
                        className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 bg-white"
                      >
                        {COLOR_OPTIONS.map((c) => (
                          <option key={c.name} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Material Grade *
                      </label>
                      <input
                        type="text"
                        required
                        value={pMaterial}
                        onChange={(e) => setPMaterial(e.target.value)}
                        className="w-full text-sm border border-slate-300 rounded-md px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Warranty *
                      </label>
                      <input
                        type="text"
                        required
                        value={pWarranty}
                        onChange={(e) => setPWarranty(e.target.value)}
                        className="w-full text-sm border border-slate-300 rounded-md px-3 py-2"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Compatible Car Brands
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {CAR_BRANDS_DATA.map((b) => {
                        const checked = pBrands.includes(b.name);
                        return (
                          <label
                            key={b.name}
                            className={`px-3 py-1.5 rounded-md border text-xs font-medium cursor-pointer ${
                              checked
                                ? 'bg-[#15181e] text-white border-[#15181e]'
                                : 'bg-slate-50 text-slate-700 border-slate-200'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setPBrands((prev) =>
                                  prev.includes(b.name)
                                    ? prev.filter((x) => x !== b.name)
                                    : [...prev, b.name]
                                )
                              }
                              className="hidden"
                            />
                            {b.name}
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Description *
                      </label>
                      <textarea
                        rows={3}
                        required
                        minLength={10}
                        value={pDescription}
                        onChange={(e) => setPDescription(e.target.value)}
                        className="w-full text-sm border border-slate-300 rounded-md px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Highlights (One per line)
                      </label>
                      <textarea
                        rows={3}
                        value={pFeaturesText}
                        onChange={(e) => setPFeaturesText(e.target.value)}
                        className="w-full text-sm border border-slate-300 rounded-md px-3 py-2"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-5 text-sm">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={pFeatured}
                          onChange={(e) => setPFeatured(e.target.checked)}
                          className="accent-[#d4a12a]"
                        />
                        <span>Feature on Home Page</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={pActive}
                          onChange={(e) => setPActive(e.target.checked)}
                          className="accent-[#d4a12a]"
                        />
                        <span>Publish Live Now</span>
                      </label>
                    </div>

                    <button
                      type="submit"
                      disabled={savingProduct}
                      className="px-6 py-2.5 bg-[#e5b33d] hover:bg-[#d4a12a] text-[#111317] font-bold text-sm rounded-md"
                    >
                      {savingProduct
                        ? 'Publishing...'
                        : editingProductId
                        ? 'Save Changes Live'
                        : 'Publish Design Live'}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* Products Table */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Seat Cover Design</th>
                    <th className="px-4 py-3">Category / Color</th>
                    <th className="px-4 py-3">Selling Price</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            referrerPolicy="no-referrer"
                            className="w-12 h-10 rounded object-cover border border-slate-200 shrink-0"
                          />
                          <div>
                            <div className="font-semibold text-slate-900">{p.name}</div>
                            <div className="text-xs text-slate-500 truncate max-w-[220px]">
                              {p.carBrands.join(', ')}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        <div>{p.category}</div>
                        <div className="text-slate-400">{p.color}</div>
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        <div className="font-bold text-slate-900">
                          ₹{p.price.toLocaleString('en-IN')}
                        </div>
                        <div className="text-xs text-slate-400 line-through">
                          ₹{p.mrp.toLocaleString('en-IN')}
                        </div>
                      </td>
                      <td className="px-4 py-3 tabular-nums font-medium text-slate-800">
                        {p.stock}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => onToggleProductActive(p)}
                          className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded ${
                            p.isActive
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {p.isActive ? (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              <span>Live</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              <span>Hidden</span>
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditProductForm(p)}
                            title="Edit design"
                            className="p-1.5 text-slate-600 hover:text-slate-950 border border-slate-200 rounded"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteProduct(p.id)}
                            title="Delete design"
                            className="p-1.5 text-rose-600 hover:text-rose-800 border border-rose-200 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ORDERS & BOOKINGS MANAGER */}
      {activeTab === 'orders' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {['All', ...ORDER_STATUSES].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setOrderFilter(st)}
                  className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                    orderFilter === st
                      ? 'bg-[#15181e] text-white'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search order ID, phone, car..."
                className="w-full text-xs border border-slate-300 rounded-md pl-9 pr-3 py-2"
              />
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
              <PackageCheck className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="font-display font-bold text-slate-900">No matching orders found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => {
                const isEditing = editingOrderId === order.id;
                return (
                  <div
                    key={order.id}
                    className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 pb-3 border-b border-slate-100">
                      <div>
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className="font-mono font-bold text-sm text-slate-900">
                            {order.orderNumber}
                          </span>
                          <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                            {order.status}
                          </span>
                          <span className="text-xs font-semibold text-slate-600">
                            {order.paymentMethod} · {order.paymentStatus}
                          </span>
                        </div>
                        <div className="text-xs text-slate-600 mt-1">
                          Customer: <span className="font-semibold text-slate-900">{order.customerName}</span> · {order.customerPhone} · {order.customerEmail}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          Car: <span className="font-semibold text-slate-800">{order.carBrand} {order.carModel} {order.carYear}</span> · Ship to: {order.shippingAddress}, {order.city}, {order.state} - {order.pincode}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-lg font-bold text-slate-900 tabular-nums">
                          ₹{order.totalAmount.toLocaleString('en-IN')}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            isEditing ? setEditingOrderId(null) : openOrderEditor(order)
                          }
                          className="mt-1 text-xs font-bold text-[#b68216] hover:underline"
                        >
                          {isEditing ? 'Close Editor' : 'Manage Dispatch & Status'}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      {order.items.map((item, i) => (
                        <div
                          key={`${item.productId}-${i}`}
                          className="flex items-center gap-2.5 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs"
                        >
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="w-9 h-9 rounded object-cover"
                          />
                          <div>
                            <div className="font-semibold text-slate-900">{item.name}</div>
                            <div className="text-slate-500 tabular-nums">
                              Qty {item.quantity} × ₹{item.price.toLocaleString('en-IN')}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {isEditing && (
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Order Status
                            </label>
                            <select
                              value={oStatus}
                              onChange={(e) => setOStatus(e.target.value as OrderStatus)}
                              className="w-full text-xs border border-slate-300 rounded px-2.5 py-2 bg-white"
                            >
                              {ORDER_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Payment Status
                            </label>
                            <select
                              value={oPayStatus}
                              onChange={(e) => setOPayStatus(e.target.value as PaymentStatus)}
                              className="w-full text-xs border border-slate-300 rounded px-2.5 py-2 bg-white"
                            >
                              <option value="Pending">Pending</option>
                              <option value="Paid">Paid</option>
                              <option value="Refunded">Refunded</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Courier Partner
                            </label>
                            <input
                              type="text"
                              value={oCourier}
                              onChange={(e) => setOCourier(e.target.value)}
                              placeholder="Delhivery / BlueDart"
                              className="w-full text-xs border border-slate-300 rounded px-2.5 py-2 bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Tracking ID / AWB
                            </label>
                            <input
                              type="text"
                              value={oTracking}
                              onChange={(e) => setOTracking(e.target.value)}
                              placeholder="AWB-98421004"
                              className="w-full text-xs border border-slate-300 rounded px-2.5 py-2 bg-white font-mono"
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <input
                            type="text"
                            value={oNote}
                            onChange={(e) => setONote(e.target.value)}
                            placeholder="Internal dispatch or installation note..."
                            className="flex-1 min-w-[220px] text-xs border border-slate-300 rounded px-3 py-2 bg-white"
                          />
                          <button
                            type="button"
                            disabled={savingOrder}
                            onClick={() => handleSaveOrderUpdate(order.id)}
                            className="px-5 py-2 bg-[#e5b33d] hover:bg-[#d4a12a] text-[#111317] font-bold text-xs rounded"
                          >
                            {savingOrder ? 'Saving...' : 'Update Order Live'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: STOREFRONT & DOMAIN SETUP */}
      {activeTab === 'domain' && (
        <form
          onSubmit={handleSaveConfig}
          className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 max-w-4xl space-y-5"
        >
          <div className="pb-3 border-b border-slate-100">
            <h2 className="font-display text-xl font-bold text-slate-900">
              Live Storefront & Custom Domain Settings
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Changes saved here update your live website branding, domain display, hero headlines, and contact channels immediately.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Company / Storefront Name *
              </label>
              <input
                type="text"
                required
                value={cfgBrandName}
                onChange={(e) => setCfgBrandName(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-md px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Live Custom Domain *
              </label>
              <input
                type="text"
                required
                value={cfgDomain}
                onChange={(e) => setCfgDomain(e.target.value)}
                placeholder="www.romaindia.in"
                className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Brand Tagline *
              </label>
              <input
                type="text"
                required
                value={cfgTagline}
                onChange={(e) => setCfgTagline(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-md px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Free Shipping Threshold (₹) *
              </label>
              <input
                type="number"
                required
                min={0}
                value={cfgThreshold}
                onChange={(e) => setCfgThreshold(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-md px-3 py-2 tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Hero Headline *
              </label>
              <input
                type="text"
                required
                value={cfgHeroTitle}
                onChange={(e) => setCfgHeroTitle(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-md px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Hero Subtitle *
              </label>
              <input
                type="text"
                required
                value={cfgHeroSubtitle}
                onChange={(e) => setCfgHeroSubtitle(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-md px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Top Announcement Strip Text
            </label>
            <input
              type="text"
              value={cfgAnnouncement}
              onChange={(e) => setCfgAnnouncement(e.target.value)}
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-2"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Support Phone *
              </label>
              <input
                type="text"
                required
                value={cfgPhone}
                onChange={(e) => setCfgPhone(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-md px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Support Email *
              </label>
              <input
                type="email"
                required
                value={cfgEmail}
                onChange={(e) => setCfgEmail(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-md px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Factory & Dispatch Address *
            </label>
            <input
              type="text"
              required
              value={cfgAddress}
              onChange={(e) => setCfgAddress(e.target.value)}
              className="w-full text-sm border border-slate-300 rounded-md px-3 py-2"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="submit"
              disabled={savingConfig}
              className="px-6 py-2.5 bg-[#e5b33d] hover:bg-[#d4a12a] text-[#111317] font-bold text-sm rounded-md"
            >
              {savingConfig ? 'Saving Live...' : 'Save & Publish Storefront Settings'}
            </button>
            {configSaved && (
              <span className="text-sm font-semibold text-emerald-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Live website settings updated!
              </span>
            )}
          </div>
        </form>
      )}

      {/* TAB 5: INQUIRIES & REVIEWS */}
      {activeTab === 'inquiries' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h2 className="font-display font-bold text-lg text-slate-900">
              Customer Inquiries ({inquiries.length})
            </h2>
            {inquiries.length === 0 ? (
              <p className="text-sm text-slate-500">No contact inquiries received yet.</p>
            ) : (
              <div className="space-y-3">
                {inquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className="border border-slate-200 rounded-lg p-4 space-y-2 text-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">{inq.name}</span>
                      <select
                        value={inq.status}
                        onChange={(e) =>
                          onUpdateInquiryStatus(
                            inq.id,
                            e.target.value as 'New' | 'In Progress' | 'Resolved'
                          )
                        }
                        className="text-xs border border-slate-300 rounded px-2 py-1 bg-white"
                      >
                        <option value="New">New</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </div>
                    <div className="text-xs text-slate-500">
                      {inq.email} {inq.phone ? `· ${inq.phone}` : ''}
                    </div>
                    <p className="text-slate-700 text-xs leading-relaxed">{inq.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h2 className="font-display font-bold text-lg text-slate-900">
              Customer Reviews ({reviews.length})
            </h2>
            <div className="space-y-3">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="border border-slate-200 rounded-lg p-4 flex items-start justify-between gap-3 text-sm"
                >
                  <div>
                    <div className="font-bold text-slate-900">
                      {rev.authorName} · {rev.rating}★
                    </div>
                    <div className="text-xs text-slate-500">
                      {rev.productName} {rev.carModel ? `(${rev.carModel})` : ''}
                    </div>
                    <p className="text-xs text-slate-700 mt-1">{rev.comment}</p>
                  </div>
                  {!rev.id.startsWith('rev-') && (
                    <button
                      type="button"
                      onClick={() => onDeleteReview(rev.id)}
                      title="Delete review"
                      className="text-rose-600 hover:text-rose-800 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
