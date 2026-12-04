import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from './firebase';
import {
  DEFAULT_STORE_CONFIG,
  SEED_PRODUCTS,
  SEED_REVIEWS,
} from './data/seedData';
import {
  CartItem,
  Inquiry,
  Order,
  OrderStatus,
  PageView,
  PaymentMethod,
  PaymentStatus,
  Product,
  Review,
  StoreConfig,
  UserPrivateProfile,
} from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { ShopView } from './components/ShopView';
import { ProductDetailView } from './components/ProductDetailView';
import {
  CarModelsView,
  ContactUsView,
  CustomerReviewsView,
  OurFactoryView,
  WishlistView,
} from './components/FactoryReviewsContactViews';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrdersView } from './components/OrdersView';
import { AdminDashboard } from './components/AdminDashboard';
import { Footer } from './components/Footer';

const CART_STORAGE_KEY = 'roma_india_cart_v1';

function AppContent() {
  const [activePage, setActivePage] = useState<PageView>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  // Auth & Role State
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdminDoc, setIsAdminDoc] = useState(false);
  const [userProfile, setUserProfile] = useState<UserPrivateProfile | null>(null);

  // Live Firestore Data
  const [firestoreProducts, setFirestoreProducts] = useState<Product[]>([]);
  const [productsLoaded, setProductsLoaded] = useState(false);
  const [hasFirestoreProducts, setHasFirestoreProducts] = useState(false);
  const [autoSeedAttempted, setAutoSeedAttempted] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [firestoreReviews, setFirestoreReviews] = useState<Review[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [storeConfig, setStoreConfig] = useState<StoreConfig>(DEFAULT_STORE_CONFIG);

  // Catalog Filter & Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [priceRange, setPriceRange] = useState('all');

  // Cart & Checkout State
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [wishlistLocal, setWishlistLocal] = useState<string[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const isAdmin = useMemo(() => {
    if (!user || !user.emailVerified) return false;
    return user.email === ADMIN_EMAIL || isAdminDoc;
  }, [user, isAdminDoc]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2600);
  };

  // Persist cart locally
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  // Update browser document title when StoreConfig updates
  useEffect(() => {
    document.title = `${storeConfig.brandName} — ${storeConfig.tagline}`;
  }, [storeConfig]);

  // Connection test + Auth listener
  useEffect(() => {
    testConnection();
    const unsubAuth = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (nextUser && nextUser.emailVerified) {
        if (nextUser.email === ADMIN_EMAIL) {
          setIsAdminDoc(true);
        } else {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
            setIsAdminDoc(adminSnap.exists());
          } catch {
            setIsAdminDoc(false);
          }
        }
      } else {
        setIsAdminDoc(false);
      }
    });
    return () => unsubAuth();
  }, []);

  // Subscribe to StoreConfig
  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'storeConfig', 'main'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as StoreConfig;
          setStoreConfig({ ...DEFAULT_STORE_CONFIG, ...data });
        }
      },
      () => {
        // Fallback smoothly to DEFAULT_STORE_CONFIG if unconfigured
      }
    );
    return () => unsub();
  }, []);

  // Subscribe to Products (Admins fetch all, Public fetches isActive == true)
  useEffect(() => {
    if (!authReady) return;
    const productsRef = collection(db, 'products');
    const q = isAdmin
      ? query(productsRef)
      : query(productsRef, where('isActive', '==', true));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({
          ...(d.data() as Omit<Product, 'id'>),
          id: d.id,
        }));
        setHasFirestoreProducts(list.length > 0);
        setFirestoreProducts(list);
        setProductsLoaded(true);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'products');
      }
    );
    return () => unsub();
  }, [authReady, isAdmin]);

  // Auto-seed starter catalog to Firestore on first Admin login when empty
  useEffect(() => {
    if (isAdmin && productsLoaded && !hasFirestoreProducts && !autoSeedAttempted) {
      setAutoSeedAttempted(true);
      handleSeedCatalog().catch(() => {});
    }
  }, [isAdmin, productsLoaded, hasFirestoreProducts, autoSeedAttempted]);

  // Subscribe to Reviews
  useEffect(() => {
    const q = query(collection(db, 'reviews'), where('rating', '>=', 1));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({
          ...(d.data() as Omit<Review, 'id'>),
          id: d.id,
        }));
        setFirestoreReviews(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'reviews');
      }
    );
    return () => unsub();
  }, []);

  // Subscribe to User Private Profile + Orders + Inquiries (auth-gated)
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      setOrders([]);
      setInquiries([]);
      setUserProfile(null);
      return;
    }

    const profileRef = doc(db, 'users', user.uid, 'private', 'info');
    const unsubProfile = onSnapshot(
      profileRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as UserPrivateProfile;
          setUserProfile(data);
          if (data.wishlistIds) setWishlistLocal(data.wishlistIds);
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, `users/${user.uid}/private/info`);
      }
    );

    const ordersQuery = isAdmin
      ? query(collection(db, 'orders'), orderBy('createdAt', 'desc'))
      : query(collection(db, 'orders'), where('userId', '==', user.uid));

    const unsubOrders = onSnapshot(
      ordersQuery,
      (snap) => {
        const list = snap.docs.map((d) => ({
          ...(d.data() as Omit<Order, 'id'>),
          id: d.id,
        }));
        setOrders(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'orders');
      }
    );

    let unsubInquiries = () => {};
    if (isAdmin) {
      unsubInquiries = onSnapshot(
        query(collection(db, 'inquiries'), orderBy('createdAt', 'desc')),
        (snap) => {
          const list = snap.docs.map((d) => ({
            ...(d.data() as Omit<Inquiry, 'id'>),
            id: d.id,
          }));
          setInquiries(list);
        },
        (err) => {
          handleFirestoreError(err, OperationType.LIST, 'inquiries');
        }
      );
    }

    return () => {
      unsubProfile();
      unsubOrders();
      unsubInquiries();
    };
  }, [authReady, user, isAdmin]);

  // Combined live products (shows Firestore catalog once seeded, otherwise starter catalog)
  const products = useMemo(() => {
    return hasFirestoreProducts ? firestoreProducts : SEED_PRODUCTS;
  }, [hasFirestoreProducts, firestoreProducts]);

  const reviews = useMemo(() => {
    return [...firestoreReviews, ...SEED_REVIEWS];
  }, [firestoreReviews]);

  const selectedProduct = useMemo(() => {
    return products.find((p) => p.id === selectedProductId) || products[0];
  }, [products, selectedProductId]);

  const navigate = (page: PageView) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProductId(product.id);
    navigate('product');
  };

  const handleSelectBrand = (brand: string) => {
    setSelectedBrands([brand]);
    navigate('shop');
  };

  const handleToggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedBrands([]);
    setSelectedColor(null);
    setPriceRange('all');
  };

  const handleLogin = async () => {
    try {
      await signInWithGoogle();
      showToast('Signed in successfully!');
    } catch {
      showToast('Google Sign-In was cancelled.');
    }
  };

  const handleLogout = async () => {
    await signOutUser();
    showToast('Signed out.');
  };

  const handleToggleWishlist = async (productId: string) => {
    const next = wishlistLocal.includes(productId)
      ? wishlistLocal.filter((id) => id !== productId)
      : [...wishlistLocal, productId];
    setWishlistLocal(next);
    showToast(
      next.includes(productId) ? 'Saved to Wishlist' : 'Removed from Wishlist'
    );

    if (user && user.emailVerified) {
      const ref = doc(db, 'users', user.uid, 'private', 'info');
      try {
        await setDoc(
          ref,
          {
            userId: user.uid,
            displayName: user.displayName || '',
            email: user.email || '',
            wishlistIds: next,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/private/info`);
      }
    }
  };

  const addItemToCart = (
    product: Product,
    qty = 1,
    carBrand = product.carBrands[0] || 'Maruti Suzuki',
    carModel = 'Standard Fit'
  ) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.productId === product.id && i.carModel === carModel
      );
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          quantity: updated[idx].quantity + qty,
        };
        return updated;
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          mrp: product.mrp,
          imageUrl: product.imageUrl,
          color: product.color,
          carBrand,
          carModel,
          quantity: qty,
        },
      ];
    });
    showToast(`${product.name} added to cart`);
    setCartOpen(true);
  };

  const handleBuyNow = (
    product: Product,
    qty: number,
    carBrand: string,
    carModel: string
  ) => {
    setCart((prev) => {
      const exists = prev.some(
        (i) => i.productId === product.id && i.carModel === carModel
      );
      if (exists) return prev;
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          mrp: product.mrp,
          imageUrl: product.imageUrl,
          color: product.color,
          carBrand,
          carModel,
          quantity: qty,
        },
      ];
    });
    setCartOpen(false);
    setCheckoutOpen(true);
  };

  const handleUpdateCartQty = (productId: string, carModel: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.carModel === carModel
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string, carModel: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.carModel === carModel)
      )
    );
  };

  const handlePlaceOrder = async (payload: {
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
  }): Promise<string> => {
    if (!user || !user.emailVerified) {
      throw new Error('Please sign in with Google to place your booking.');
    }

    const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
    const mrpTotal = cart.reduce((s, i) => s + i.mrp * i.quantity, 0);
    const discount = Math.max(0, mrpTotal - subtotal);
    const shippingFee = subtotal >= storeConfig.freeShippingThreshold ? 0 : 149;
    const totalAmount = subtotal + shippingFee;
    const itemCount = cart.reduce((s, i) => s + i.quantity, 0);
    const orderNumber = `ROMA-${new Date().getFullYear()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;
    const orderId = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    const orderDoc = {
      orderNumber,
      userId: user.uid,
      customerName: payload.customerName,
      customerEmail: user.email || '',
      customerPhone: payload.customerPhone,
      shippingAddress: payload.shippingAddress,
      city: payload.city,
      state: payload.state,
      pincode: payload.pincode,
      carBrand: payload.carBrand,
      carModel: payload.carModel,
      carYear: payload.carYear,
      paymentMethod: payload.paymentMethod,
      paymentStatus: payload.paymentMethod === 'COD' ? 'Pending' : 'Paid',
      status: 'Pending',
      items: cart.map((c) => ({
        productId: c.productId,
        name: c.name,
        price: c.price,
        mrp: c.mrp,
        quantity: c.quantity,
        imageUrl: c.imageUrl,
        color: c.color,
      })),
      itemCount,
      subtotal,
      discount,
      shippingFee,
      totalAmount,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'orders', orderId), orderDoc);
      // Also save customer's private delivery profile for 1-click next checkout
      await setDoc(
        doc(db, 'users', user.uid, 'private', 'info'),
        {
          userId: user.uid,
          displayName: payload.customerName,
          email: user.email || '',
          phone: payload.customerPhone,
          defaultAddress: payload.shippingAddress,
          city: payload.city,
          state: payload.state,
          pincode: payload.pincode,
          wishlistIds: wishlistLocal,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `orders/${orderId}`);
    }

    setCart([]);
    return orderNumber;
  };

  const handleCancelOrder = async (orderId: string) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: 'Cancelled',
        updatedAt: serverTimestamp(),
      });
      showToast('Order cancelled.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleSubmitReview = async (data: {
    productId: string;
    productName: string;
    rating: number;
    carModel: string;
    comment: string;
  }) => {
    if (!user || !user.emailVerified) return;
    const reviewId = `rev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    try {
      await setDoc(doc(db, 'reviews', reviewId), {
        userId: user.uid,
        productId: data.productId,
        productName: data.productName,
        authorName: user.displayName || 'Roma India Customer',
        carModel: data.carModel,
        rating: data.rating,
        comment: data.comment,
        verified: true,
        createdAt: serverTimestamp(),
      });
      showToast('Review posted!');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `reviews/${reviewId}`);
    }
  };

  const handleSubmitInquiry = async (data: {
    name: string;
    email: string;
    phone: string;
    message: string;
  }) => {
    const id = `inq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    try {
      await setDoc(doc(db, 'inquiries', id), {
        name: data.name,
        email: data.email,
        phone: data.phone,
        message: data.message,
        status: 'New',
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `inquiries/${id}`);
    }
  };

  // Admin Operations
  const handleSeedCatalog = async () => {
    const batch = writeBatch(db);
    for (const prod of SEED_PRODUCTS) {
      batch.set(doc(db, 'products', prod.id), {
        name: prod.name,
        slug: prod.slug,
        category: prod.category,
        color: prod.color,
        price: prod.price,
        mrp: prod.mrp,
        stock: prod.stock,
        rating: prod.rating,
        reviewCount: prod.reviewCount,
        imageUrl: prod.imageUrl,
        galleryUrls: prod.galleryUrls || [prod.imageUrl],
        carBrands: prod.carBrands,
        features: prod.features || [],
        material: prod.material,
        warranty: prod.warranty,
        description: prod.description,
        featured: prod.featured,
        isActive: prod.isActive,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    try {
      await batch.commit();
      showToast('Starter catalog synced to Firestore!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'products');
    }
  };

  const handleSaveProduct = async (
    productData: Omit<Product, 'createdAt' | 'updatedAt'>,
    isEdit: boolean
  ) => {
    const { id, ...fields } = productData;
    const ref = doc(db, 'products', id);
    try {
      if (isEdit && hasFirestoreProducts) {
        await updateDoc(ref, {
          ...fields,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          ...fields,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      showToast(isEdit ? 'Design updated live!' : 'New design published live!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `products/${id}`);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await deleteDoc(doc(db, 'products', productId));
      showToast('Design removed.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${productId}`);
    }
  };

  const handleToggleProductActive = async (product: Product) => {
    try {
      await updateDoc(doc(db, 'products', product.id), {
        isActive: !product.isActive,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `products/${product.id}`);
    }
  };

  const handleUpdateOrder = async (
    orderId: string,
    updates: {
      status: OrderStatus;
      paymentStatus: PaymentStatus;
      courierName: string;
      trackingId: string;
      adminNote: string;
    }
  ) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: updates.status,
        paymentStatus: updates.paymentStatus,
        courierName: updates.courierName,
        trackingId: updates.trackingId,
        adminNote: updates.adminNote,
        updatedAt: serverTimestamp(),
      });
      showToast('Order updated live!');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleUpdateStoreConfig = async (config: Omit<StoreConfig, 'updatedAt'>) => {
    try {
      await setDoc(doc(db, 'storeConfig', 'main'), {
        ...config,
        updatedAt: serverTimestamp(),
      });
      showToast('Storefront & domain settings updated live!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'storeConfig/main');
    }
  };

  const handleUpdateInquiryStatus = async (
    id: string,
    status: 'New' | 'In Progress' | 'Resolved'
  ) => {
    try {
      await updateDoc(doc(db, 'inquiries', id), { status });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `inquiries/${id}`);
    }
  };

  const handleDeleteReview = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'reviews', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `reviews/${id}`);
    }
  };

  const totalCartItems = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#f6f7f9] text-[#12151a]">
      <Header
        activePage={activePage}
        onNavigate={navigate}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={() => navigate('shop')}
        cartCount={totalCartItems}
        wishlistCount={wishlistLocal.length}
        onOpenCart={() => setCartOpen(true)}
        user={user}
        isAdmin={isAdmin}
        onLogin={handleLogin}
        onLogout={handleLogout}
        storeConfig={storeConfig}
      />

      <main className="flex-1">
        {activePage === 'home' && (
          <HomeView
            products={products}
            storeConfig={storeConfig}
            wishlistIds={wishlistLocal}
            onToggleWishlist={handleToggleWishlist}
            onSelectProduct={handleSelectProduct}
            onAddToCart={(p) => addItemToCart(p)}
            onNavigate={navigate}
            onSelectBrand={handleSelectBrand}
          />
        )}

        {(activePage === 'shop' || activePage === 'premium') && (
          <ShopView
            products={
              activePage === 'premium'
                ? products.filter((p) => p.featured || p.price >= 2700)
                : products
            }
            title={
              activePage === 'premium' ? 'Premium Collection' : 'Car Seat Covers'
            }
            subtitle={
              activePage === 'premium'
                ? 'Flagship Imperial Napa & Diamond Quilted Editions'
                : storeConfig.tagline
            }
            selectedBrands={selectedBrands}
            onToggleBrand={handleToggleBrand}
            selectedColor={selectedColor}
            onSelectColor={setSelectedColor}
            priceRange={priceRange}
            onSelectPriceRange={setPriceRange}
            searchQuery={searchQuery}
            onClearFilters={handleClearFilters}
            wishlistIds={wishlistLocal}
            onToggleWishlist={handleToggleWishlist}
            onSelectProduct={handleSelectProduct}
            onAddToCart={(p) => addItemToCart(p)}
            onNavigate={navigate}
          />
        )}

        {activePage === 'car-models' && (
          <CarModelsView onSelectBrand={handleSelectBrand} />
        )}

        {activePage === 'product' && selectedProduct && (
          <ProductDetailView
            product={selectedProduct}
            reviews={reviews}
            isWishlisted={wishlistLocal.includes(selectedProduct.id)}
            user={user}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={addItemToCart}
            onBuyNow={handleBuyNow}
            onSubmitReview={handleSubmitReview}
            onLogin={handleLogin}
            onNavigate={navigate}
          />
        )}

        {activePage === 'factory' && (
          <OurFactoryView storeConfig={storeConfig} onNavigate={navigate} />
        )}

        {activePage === 'reviews' && (
          <CustomerReviewsView
            reviews={reviews}
            products={products}
            user={user}
            onLogin={handleLogin}
            onSubmitReview={handleSubmitReview}
          />
        )}

        {activePage === 'contact' && (
          <ContactUsView
            storeConfig={storeConfig}
            onSubmitInquiry={handleSubmitInquiry}
          />
        )}

        {activePage === 'orders' && (
          <OrdersView
            orders={orders}
            user={user}
            onLogin={handleLogin}
            onCancelOrder={handleCancelOrder}
            onNavigate={navigate}
          />
        )}

        {activePage === 'wishlist' && (
          <WishlistView
            products={products}
            wishlistIds={wishlistLocal}
            onToggleWishlist={handleToggleWishlist}
            onSelectProduct={handleSelectProduct}
            onAddToCart={(p) => addItemToCart(p)}
            onNavigate={navigate}
          />
        )}

        {activePage === 'admin' && (
          <AdminDashboard
            user={user}
            isAdmin={isAdmin}
            products={products}
            hasFirestoreProducts={hasFirestoreProducts}
            orders={orders}
            inquiries={inquiries}
            reviews={reviews}
            storeConfig={storeConfig}
            onLogin={handleLogin}
            onSeedCatalog={handleSeedCatalog}
            onSaveProduct={handleSaveProduct}
            onDeleteProduct={handleDeleteProduct}
            onToggleProductActive={handleToggleProductActive}
            onUpdateOrder={handleUpdateOrder}
            onUpdateStoreConfig={handleUpdateStoreConfig}
            onUpdateInquiryStatus={handleUpdateInquiryStatus}
            onDeleteReview={handleDeleteReview}
          />
        )}
      </main>

      <Footer storeConfig={storeConfig} onNavigate={navigate} />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onProceedToCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
        storeConfig={storeConfig}
      />

      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        items={cart}
        user={user}
        profile={userProfile}
        storeConfig={storeConfig}
        onLogin={handleLogin}
        onPlaceOrder={handlePlaceOrder}
        onViewOrders={() => navigate('orders')}
      />

      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 bg-[#12151b] text-white border border-[#e5b33d]/50 px-4 py-2.5 rounded-lg shadow-lg text-xs font-semibold"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
