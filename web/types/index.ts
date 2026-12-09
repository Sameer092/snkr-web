export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  avatar?: { url: string; publicId: string };
  wishlist: string[];
  addresses: Address[];
  isEmailVerified: boolean;
  isActive: boolean;
  createdAt: string;
  lastLogin?: string;
}

export interface Address {
  _id: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  isDefault: boolean;
}

export interface ProductVariant {
  _id: string;
  size: string;
  stock: number;
  sku?: string;
}

export interface ProductImage {
  _id: string;
  url: string;
  publicId?: string;
  alt: string;
  isPrimary: boolean;
}

export interface Product {
  _id: string;
  title: string;
  slug: string;
  description: string;
  shortDescription?: string;
  brand: string;
  category: string;
  gender: string;
  images: ProductImage[];
  price: number;
  salePrice?: number;
  effectivePrice: number;
  discountPercent: number;
  colorway?: string;
  material?: string;
  colors: string[];
  variants: ProductVariant[];
  totalStock: number;
  isAvailable: boolean;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isFlashSale: boolean;
  flashSaleEnds?: string;
  tags: string[];
  styleCode?: string;
  releaseDate?: string;
  ratings: { average: number; count: number };
  soldCount: number;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  productId: string;
  product: Product;
  size: string;
  quantity: number;
  price: number;
}

export interface OrderItem {
  product: string | Product;
  title: string;
  image: string;
  brand: string;
  size: string;
  color?: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  user: string | User;
  items: OrderItem[];
  shippingAddress: Address;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  statusHistory: { status: string; timestamp: string; note?: string }[];
  subtotal: number;
  shippingCost: number;
  tax: number;
  discount: number;
  totalPrice: number;
  coupon?: { code: string; discountAmount: number };
  shippingMethod: string;
  trackingNumber?: string;
  trackingUrl?: string;
  estimatedDelivery?: string;
  deliveredAt?: string;
  createdAt: string;
}

export interface Review {
  _id: string;
  user: { _id: string; name: string; avatar?: { url: string } };
  product: string;
  rating: number;
  title?: string;
  comment: string;
  images?: { url: string }[];
  isVerifiedPurchase: boolean;
  helpfulVotes: number;
  fit?: string;
  comfort?: number;
  quality?: number;
  createdAt: string;
}

export interface Coupon {
  _id: string;
  code: string;
  type: 'percentage' | 'fixed' | 'free_shipping';
  discount: number;
  maxDiscount?: number;
  minOrderAmount: number;
  expiryDate: string;
  usageLimit?: number;
  usageCount: number;
  isActive: boolean;
  description?: string;
}

export interface Banner {
  _id: string;
  title: string;
  subtitle?: string;
  image: { url: string; publicId?: string; mobileUrl?: string };
  cta: { text: string; link: string };
  position: string;
  order: number;
  backgroundColor: string;
  textColor: string;
  isActive: boolean;
}

export interface PaginationMeta {
  currentPage: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  limit: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  pagination: PaginationMeta & { totalProducts?: number; totalOrders?: number };
}

export type SortOption = '-createdAt' | 'price-asc' | 'price-desc' | '-soldCount' | '-ratings.average';

export interface ProductFilters {
  brand?: string;
  category?: string;
  gender?: string;
  minPrice?: number;
  maxPrice?: number;
  size?: string;
  color?: string;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isFlashSale?: boolean;
  sort?: SortOption;
  q?: string;
  page?: number;
  limit?: number;
}
