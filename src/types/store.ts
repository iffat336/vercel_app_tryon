export type ProductCategory = "apparel" | "footwear" | "accessories";
export type UserRole = "customer" | "admin";
export type OrderStatus = "confirmed" | "processing" | "fulfilled";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type PaymentProvider = "local" | "stripe";
export type FitPreference = "tailored" | "true-to-size" | "relaxed";
export type TryOnConfidence = "high" | "medium";
export type GarmentZone =
  | "top"
  | "bra"
  | "leggings"
  | "shorts"
  | "set"
  | "footwear"
  | "headwear"
  | "socks"
  | "handheld"
  | "accessory";

export type ProductImage = {
  src: string;
  alt: string;
};

export type Product = {
  slug: string;
  name: string;
  shortName: string;
  category: ProductCategory;
  collection: string;
  eyebrow: string;
  price: number;
  accent?: string;
  badge?: string;
  color: string;
  description: string;
  longDescription: string;
  sizes: string[];
  materials: string[];
  features: string[];
  metrics?: { label: string; value: string }[];
  images: ProductImage[];
  related: string[];
};

export type CartItem = {
  id: string;
  productSlug: string;
  quantity: number;
  size: string;
  color: string;
};

export type Cart = {
  items: CartItem[];
};

export type CartLine = CartItem & {
  product: Product;
  lineTotal: number;
};

export type CartSummary = {
  items: CartLine[];
  subtotal: number;
  shipping: number;
  taxes: number;
  total: number;
  itemCount: number;
};

export type CheckoutInput = {
  name: string;
  email: string;
  address: string;
  city: string;
  country: string;
  postalCode: string;
};

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  username?: string | null;
  createdAt: string;
  emailVerifiedAt?: string | null;
};

export type AuthSession = {
  token: string;
  user: AuthUser;
  expiresAt: string;
};

export type CustomerProfile = {
  user: AuthUser;
  bodyProfile?: BodyProfile;
};

export type Order = {
  id: string;
  accessToken?: string;
  userId?: string | null;
  createdAt: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentProvider?: PaymentProvider;
  paymentReference?: string | null;
  customer: CheckoutInput;
  summary: CartSummary;
};

export type NewsletterSignup = {
  email: string;
  createdAt: string;
};

export type InventoryRecord = {
  productSlug: string;
  stock: number;
  updatedAt: string;
};

export type EmailDelivery = {
  id: string;
  recipient: string;
  kind: string;
  subject: string;
  provider: string;
  status: string;
  createdAt: string;
};

export type AdminOverview = {
  orderCount: number;
  customerCount: number;
  newsletterSubscribers: number;
  emailDeliveries: number;
  revenue: number;
  unitsSold: number;
  averageOrderValue: number;
  lowStock: Array<InventoryRecord & { productName: string }>;
  topProducts: Array<{
    productSlug: string;
    productName: string;
    quantitySold: number;
    revenue: number;
  }>;
  recentOrders: Order[];
};

export type BodyProfile = {
  heightCm: number;
  chestCm: number;
  waistCm?: number;
  fitPreference: FitPreference;
};

export type TryOnAvatar = {
  garmentZone: GarmentZone;
  accent: string;
  heightScale: number;
  shoulderScale: number;
  waistScale: number;
  legScale: number;
};

export type TryOnRecommendation = {
  recommendedSize: string;
  confidence: TryOnConfidence;
  fitSummary: string;
  stylingNote: string;
  silhouette: string;
  avatar: TryOnAvatar;
};

export type PhotoTryOnOverlay = {
  enabled: boolean;
  opacity: number;
  scale: number;
  offsetY: number;
  widthScale: number;
  note: string;
};

export type AiTryOnPreview = {
  provider: string;
  imageUrl: string;
  note: string;
  prompt: string;
};

export type TryOnResponse = {
  product: {
    slug: string;
    name: string;
    shortName: string;
    color: string;
    price: number;
    image: ProductImage;
    sizes: string[];
  };
  profile: Required<BodyProfile>;
  recommendation: TryOnRecommendation;
  photoOverlay?: PhotoTryOnOverlay;
  aiPreview?: AiTryOnPreview;
};

export type CheckoutResponse =
  | {
      mode: "local";
      orderId: string;
      accessToken: string;
    }
  | {
      mode: "stripe";
      checkoutUrl: string;
    };

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type AdminLoginInput = {
  username: string;
  password: string;
};
