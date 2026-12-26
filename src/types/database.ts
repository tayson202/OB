export type UserRole = "customer" | "admin";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "tailoring"
  | "shipped"
  | "delivered"
  | "cancelled";
export type PaymentMethod = "cod" | "card" | "wire";
export type PaymentStatus = "unpaid" | "pending" | "paid" | "refunded";
export type GarmentArchetype =
  | "trench"
  | "shell"
  | "cape"
  | "knit"
  | "hoodie"
  | "pants"
  | "shirt"
  | "tee"
  | "compression-ss"
  | "compression-ls"
  | "jogger";
export type ViewingStatus = "requested" | "confirmed" | "completed" | "cancelled";

export interface MaterialParams {
  roughness?: number;
  metalness?: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
  sheen?: number;
  sheenColor?: string;
  bumpScale?: number;
}

export interface ProductSpecItem {
  label: string;
  value: string;
}

export interface CategoryRecord {
  id: string;
  code: string;
  name: string;
  slug: string;
  subtitle: string | null;
  description: string | null;
  hero_image_url: string | null;
  environment_preset: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductVariantRecord {
  id: string;
  product_id: string;
  sku: string;
  color_name: string;
  color_hex: string;
  finish_key: string;
  size: string;
  price_override_cents: number | null;
  stock_quantity: number;
  reserved_quantity: number;
  material_params: MaterialParams;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductImageRecord {
  id: string;
  product_id: string;
  url: string;
  alt_text: string;
  finish_key: string | null;
  sort_order: number;
  is_primary: boolean;
  created_at: string;
}

export interface ProductRecord {
  id: string;
  category_id: string | null;
  sku: string;
  name: string;
  slug: string;
  subtitle: string | null;
  description: string;
  material_composition: string | null;
  gsm_weight: string | null;
  origin: string | null;
  care_instructions: string | null;
  base_price_cents: number;
  currency: string;
  featured: boolean;
  is_active: boolean;
  model_url: string | null;
  model_archetype: GarmentArchetype;
  default_finish: string;
  edition_size: number | null;
  specs: ProductSpecItem[];
  created_at: string;
  updated_at: string;
}

export interface ProductWithDetails extends ProductRecord {
  category: CategoryRecord | null;
  variants: ProductVariantRecord[];
  images: ProductImageRecord[];
}

export interface ProfileRecord {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface ShippingAddress {
  full_name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state_province?: string;
  postal_code: string;
  country_code: string;
}

export interface OrderRecord {
  id: string;
  order_number: string;
  user_id: string | null;
  guest_email: string;
  customer_name: string;
  customer_phone: string;
  shipping_address: ShippingAddress;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  status: OrderStatus;
  currency: string;
  subtotal_cents: number;
  shipping_cents: number;
  tax_cents: number;
  total_cents: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItemRecord {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  product_name: string;
  variant_label: string;
  sku: string;
  image_url: string | null;
  unit_price_cents: number;
  quantity: number;
  line_total_cents: number;
  created_at: string;
}

export interface OrderWithItems extends OrderRecord {
  items: OrderItemRecord[];
}

export interface NewsletterSubscriberRecord {
  id: string;
  email: string;
  source: string;
  status: "subscribed" | "unsubscribed";
  created_at: string;
}

export interface AtelierViewingRecord {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  city: string;
  preferred_date: string | null;
  notes: string | null;
  status: ViewingStatus;
  created_at: string;
}
