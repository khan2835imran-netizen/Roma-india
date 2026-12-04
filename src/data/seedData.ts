import { Product, Review, StoreConfig } from '../types';

export const HERO_BANNER_IMAGE = '/src/assets/images/hero_seat_cover_1796405202403.jpg';
export const SEDAN_BANNER_IMAGE = '/src/assets/images/factory_sedan_banner_1796405203924.jpg';

export const IMG_CLASSIC_BLACK = '/src/assets/images/product_classic_black_1796405202195.jpg';
export const IMG_LUXURY_BEIGE = '/src/assets/images/product_luxury_beige_1796405202560.jpg';
export const IMG_SPORTY_RED = '/src/assets/images/product_sporty_red_1796405202685.jpg';
export const IMG_PREMIUM_GREY = '/src/assets/images/product_premium_grey_1796405203248.jpg';

export const CAR_BRANDS_DATA: {
  name: string;
  models: string[];
}[] = [
  {
    name: 'Maruti Suzuki',
    models: ['Swift', 'Baleno', 'Brezza', 'Dzire', 'Ertiga', 'Grand Vitara', 'WagonR', 'Fronx'],
  },
  {
    name: 'Hyundai',
    models: ['Creta', 'Venue', 'i20', 'Grand i10 Nios', 'Verna', 'Exter', 'Alcazar'],
  },
  {
    name: 'Tata',
    models: ['Nexon', 'Punch', 'Harrier', 'Safari', 'Altroz', 'Tiago', 'Curvv'],
  },
  {
    name: 'Honda',
    models: ['City', 'Amaze', 'Elevate', 'WR-V', 'Jazz'],
  },
  {
    name: 'Toyota',
    models: ['Innova Crysta', 'Innova Hycross', 'Fortuner', 'Urban Cruiser Hyryder', 'Glanza'],
  },
  {
    name: 'Mahindra',
    models: ['Scorpio-N', 'XUV700', 'XUV3XO', 'Thar', 'Bolero'],
  },
  {
    name: 'Kia',
    models: ['Seltos', 'Sonet', 'Carens'],
  },
];

export const COLOR_OPTIONS: { name: string; hex: string }[] = [
  { name: 'Black', hex: '#181a1f' },
  { name: 'Beige', hex: '#d7c39c' },
  { name: 'Red', hex: '#c82333' },
  { name: 'Grey', hex: '#6c757d' },
  { name: 'Tan', hex: '#a86b3a' },
  { name: 'Blue', hex: '#2457a7' },
  { name: 'Green', hex: '#1f6e43' },
];

export const DEFAULT_STORE_CONFIG: StoreConfig = {
  brandName: 'Roma India',
  tagline: 'Automotive Car Seat Covers',
  customDomain: 'www.romaindia.in',
  heroTitle: 'Premium Car Seat Covers',
  heroSubtitle: 'Style • Comfort • Protection',
  supportPhone: '+91 98765 43210',
  supportEmail: 'info@romaindia.in',
  factoryAddress: 'Plot No. 123, Industrial Area, New Delhi - 110001',
  freeShippingThreshold: 1999,
  announcementText: 'Free Pan-India Express Delivery on Orders Above ₹1,999 · 100% Custom Bucket Fit',
};

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'classic-black-diamond',
    name: 'Classic Black Car Seat Cover',
    slug: 'classic-black-diamond',
    category: 'Diamond Quilted',
    color: 'Black',
    price: 2499,
    mrp: 4999,
    stock: 48,
    rating: 4.8,
    reviewCount: 12846,
    imageUrl: IMG_CLASSIC_BLACK,
    galleryUrls: [IMG_CLASSIC_BLACK, HERO_BANNER_IMAGE, IMG_PREMIUM_GREY, IMG_LUXURY_BEIGE],
    carBrands: ['Maruti Suzuki', 'Hyundai', 'Tata', 'Honda', 'Toyota'],
    features: [
      'Premium Quality Leather',
      'Perfect Fit for All Cars',
      'Easy to Install',
      'Long Lasting',
    ],
    material: '1.2mm High-Density Napa Leatherette',
    warranty: '2 Years Replacement Warranty',
    description:
      'Upgrade your car interior with our signature Classic Black diamond-quilted seat covers. Engineered in our New Delhi facility with high-density foam lamination, breathable micro-perforation, and double-lock contrast stitching for OEM-grade bucket fitment.',
    featured: true,
    isActive: true,
  },
  {
    id: 'luxury-beige-edition',
    name: 'Luxury Beige Seat Cover',
    slug: 'luxury-beige-edition',
    category: 'Luxury Comfort',
    color: 'Beige',
    price: 2499,
    mrp: 4999,
    stock: 35,
    rating: 4.7,
    reviewCount: 9420,
    imageUrl: IMG_LUXURY_BEIGE,
    galleryUrls: [IMG_LUXURY_BEIGE, HERO_BANNER_IMAGE, IMG_CLASSIC_BLACK],
    carBrands: ['Hyundai', 'Honda', 'Toyota', 'Maruti Suzuki'],
    features: [
      'UV & Heat Resistant Surface',
      '14mm Extra Cushion Padding',
      'Airbag Safe Side Seams',
      'Stain-Guard Water Repellent',
    ],
    material: 'Italian Grain Soft-Touch PU Leather',
    warranty: '2 Years Color & Peel Warranty',
    description:
      'Crafted for refined executive cabins, the Luxury Beige Edition transforms your cabin with warm ivory tones, diamond-stitched bolsters, and plush lumbar cushioning designed for long highway journeys.',
    featured: true,
    isActive: true,
  },
  {
    id: 'sporty-red-gt',
    name: 'Sporty Red GT Edition',
    slug: 'sporty-red-gt',
    category: 'Sporty Bucket',
    color: 'Red',
    price: 2699,
    mrp: 5499,
    stock: 29,
    rating: 4.9,
    reviewCount: 7815,
    imageUrl: IMG_SPORTY_RED,
    galleryUrls: [IMG_SPORTY_RED, IMG_CLASSIC_BLACK, HERO_BANNER_IMAGE],
    carBrands: ['Maruti Suzuki', 'Tata', 'Hyundai', 'Mahindra', 'Kia'],
    features: [
      'Perforated Racing Side Bolsters',
      'Bold Crimson Contrast Stitching',
      'Anti-Slip Under-Seat Straps',
      'Sweat-Free Breathable Center',
    ],
    material: 'Sport Perforated Napa & Carbon-Weave Trim',
    warranty: '2 Years Stitch & Fitment Warranty',
    description:
      'Inspired by track-ready cockpits, the Sporty Red GT Edition pairs deep matte charcoal centers with crimson side wings and contoured thigh support for hatchbacks and compact SUVs.',
    featured: true,
    isActive: true,
  },
  {
    id: 'diamond-stitch-gold',
    name: 'Diamond Stitch Imperial Black',
    slug: 'diamond-stitch-gold',
    category: 'Napa Leather',
    color: 'Black',
    price: 2999,
    mrp: 5999,
    stock: 22,
    rating: 4.9,
    reviewCount: 6340,
    imageUrl: HERO_BANNER_IMAGE,
    galleryUrls: [HERO_BANNER_IMAGE, IMG_CLASSIC_BLACK, IMG_PREMIUM_GREY],
    carBrands: ['Toyota', 'Mahindra', 'Tata', 'Hyundai', 'Honda'],
    features: [
      'Champagne Gold Piping Trim',
      '16mm Dual-Density Memory Foam',
      'Precision CNC Pattern Cut',
      'Full Rear Armrest & Headrest Set',
    ],
    material: 'Roma Imperial Napa Leatherette',
    warranty: '3 Years Flagship Warranty',
    description:
      'Our flagship Roma India masterpiece featuring signature champagne-gold piping and bespoke diamond quilting. Tailored specifically to your car model for wrinkle-free showroom perfection.',
    featured: true,
    isActive: true,
  },
  {
    id: 'premium-grey-suv',
    name: 'Premium Grey SUV Cover',
    slug: 'premium-grey-suv',
    category: 'Custom Fit',
    color: 'Grey',
    price: 2799,
    mrp: 5499,
    stock: 40,
    rating: 4.6,
    reviewCount: 5112,
    imageUrl: IMG_PREMIUM_GREY,
    galleryUrls: [IMG_PREMIUM_GREY, IMG_CLASSIC_BLACK, IMG_LUXURY_BEIGE],
    carBrands: ['Tata', 'Mahindra', 'Kia', 'Toyota', 'Hyundai'],
    features: [
      'Heavy-Duty Scratch Resistance',
      'Rear Seat Map Pockets Included',
      'Split 60:40 Rear Bench Compatible',
      'Easy Wipe-Clean Finish',
    ],
    material: 'Matte Slate Automotive Leatherette',
    warranty: '2 Years Replacement Warranty',
    description:
      'Built tough for daily family commutes and weekend road trips. Matte charcoal slate tones resist dust and scuffs while preserving a calm, contemporary SUV cabin aesthetic.',
    featured: false,
    isActive: true,
  },
  {
    id: 'beige-comfort-pro',
    name: 'Beige Comfort Pro 7-Seater',
    slug: 'beige-comfort-pro',
    category: 'Luxury Comfort',
    color: 'Beige',
    price: 3499,
    mrp: 6999,
    stock: 18,
    rating: 4.8,
    reviewCount: 3890,
    imageUrl: IMG_LUXURY_BEIGE,
    galleryUrls: [IMG_LUXURY_BEIGE, IMG_PREMIUM_GREY],
    carBrands: ['Toyota', 'Mahindra', 'Maruti Suzuki', 'Kia'],
    features: [
      'Complete 3-Row 7-Seater Coverage',
      'Captain Seat & Bench Options',
      'Cool-Touch Summer Coating',
      'ISOFIX Child Seat Cutouts',
    ],
    material: 'Soft-Grain Breathable Art Leather',
    warranty: '2 Years Manufacturer Warranty',
    description:
      'Full 3-row coverage engineered for Ertiga, Innova Crysta, Hycross, Carens, and Safari. Keeps every passenger row cool, cushioned, and effortlessly easy to clean.',
    featured: false,
    isActive: true,
  },
];

export const SEED_REVIEWS: Review[] = [
  {
    id: 'rev-rohit-sharma',
    userId: 'seed-user-1',
    productId: 'classic-black-diamond',
    productName: 'Classic Black Car Seat Cover',
    authorName: 'Rohit Sharma',
    carModel: 'Hyundai Creta 2024',
    rating: 5,
    comment: 'Very good quality and perfect fit! The diamond stitching looks factory-installed and zero wrinkles after 4 months of daily driving.',
    verified: true,
  },
  {
    id: 'rev-priya-singh',
    userId: 'seed-user-2',
    productId: 'luxury-beige-edition',
    productName: 'Luxury Beige Seat Cover',
    authorName: 'Priya Singh',
    carModel: 'Honda City ZX',
    rating: 5,
    comment: 'Amazing product. Highly recommend! Cabin looks bright and luxurious, and spills wipe right off with a damp cloth.',
    verified: true,
  },
  {
    id: 'rev-amit-kumar',
    userId: 'seed-user-3',
    productId: 'sporty-red-gt',
    productName: 'Sporty Red GT Edition',
    authorName: 'Amit Kumar',
    carModel: 'Tata Nexon Fearless',
    rating: 5,
    comment: 'Value for money. Delivery reached Jaipur in 3 days and my local installer praised the heavy-duty zipper and strap quality.',
    verified: true,
  },
];
