import { z } from "zod";

export const checkoutItemSchema = z.object({
  variant_id: z.string().min(1),
  quantity: z.number().int().min(1).max(20),
});

export const shippingAddressSchema = z.object({
  full_name: z.string().trim().min(2, "Full name is required").max(120),
  phone: z
    .string()
    .trim()
    .min(6, "Valid phone number is required")
    .max(30),
  line1: z.string().trim().min(4, "Street address is required").max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(2, "City is required").max(100),
  state_province: z.string().trim().max(100).optional(),
  postal_code: z.string().trim().min(2, "Postal code is required").max(24),
  country_code: z.string().trim().length(2).default("US"),
});

export const createOrderSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  customer_name: z.string().trim().min(2, "Customer name is required").max(120),
  customer_phone: z.string().trim().min(6, "Phone number is required").max(30),
  shipping_address: shippingAddressSchema,
  payment_method: z.enum(["cod", "card", "wire"]).default("cod"),
  notes: z.string().trim().max(500).optional(),
  items: z.array(checkoutItemSchema).min(1, "Your bag is empty").max(30),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  source: z.string().trim().max(40).default("footer"),
});

export const atelierViewingSchema = z.object({
  full_name: z.string().trim().min(2, "Full name is required").max(120),
  email: z.string().trim().email("Valid email address is required"),
  phone: z.string().trim().max(30).optional(),
  city: z.enum(["Paris", "Tokyo", "New York", "Milan", "London"]),
  preferred_date: z.string().trim().optional(),
  notes: z.string().trim().max(500).optional(),
});

export const adminProductSchema = z.object({
  id: z.string().uuid().optional(),
  category_id: z.string().uuid().nullable().optional(),
  sku: z.string().trim().min(2).max(60),
  name: z.string().trim().min(2).max(140),
  slug: z.string().trim().min(2).max(160),
  subtitle: z.string().trim().max(200).nullable().optional(),
  description: z.string().trim().min(10).max(3000),
  material_composition: z.string().trim().max(250).nullable().optional(),
  gsm_weight: z.string().trim().max(40).nullable().optional(),
  origin: z.string().trim().max(120).nullable().optional(),
  care_instructions: z.string().trim().max(400).nullable().optional(),
  base_price_cents: z.number().int().min(0),
  featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
  model_url: z.string().trim().nullable().optional(),
  model_archetype: z
    .enum([
      "trench",
      "shell",
      "cape",
      "knit",
      "hoodie",
      "pants",
      "shirt",
      "tee",
      "compression-ss",
      "compression-ls",
      "jogger",
    ])
    .default("trench"),
  default_finish: z.string().trim().default("obsidian-wool"),
  edition_size: z.number().int().positive().nullable().optional(),
  stock_quantity: z.number().int().min(0).optional(),
  image_url: z.string().trim().optional(),
});

export const adminCategorySchema = z.object({
  id: z.string().uuid().optional(),
  code: z.string().trim().min(1).max(10),
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(120),
  subtitle: z.string().trim().max(160).nullable().optional(),
  description: z.string().trim().max(800).nullable().optional(),
  hero_image_url: z.string().trim().nullable().optional(),
  environment_preset: z.string().trim().default("obsidian"),
  sort_order: z.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
});

export const adminOrderStatusSchema = z.object({
  status: z.enum([
    "pending",
    "confirmed",
    "tailoring",
    "shipped",
    "delivered",
    "cancelled",
  ]),
  payment_status: z.enum(["unpaid", "pending", "paid", "refunded"]).optional(),
});
