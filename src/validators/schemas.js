import { z } from "zod";
export const categorySchema = z.object({ name: z.string().min(1), slug: z.string().min(1), description: z.string().optional(), parent: z.string().optional(), isActive: z.boolean().optional() });
export const listingQuerySchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  condition: z.enum(["new", "used"]).optional(),
  location: z.string().optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
  sort: z.enum(["price_asc", "price_desc", "newest", "views"]).optional(),
  featured: z.coerce.boolean().optional(),
  page: z.coerce.number().optional(),
  limit: z.coerce.number().optional(),
});

export const createListingSchema = z.object({
  category: z.string().min(1),
  title: z.string().min(1).max(200),
  description: z.string().optional(),
  price: z.coerce.number().positive(),
  images: z.array(z.string().url()).optional(),
  condition: z.enum(["new", "like-new", "used", "refurbished"]).default("used"),
  location: z.string().optional(),
});

export const updateListingSchema = createListingSchema.partial();

export const applicationSchema = z.object({
  businessName: z.string().optional(),
  businessDescription: z.string().optional(),
  nidOrDocument: z.string().optional(),
  note: z.string().optional(),
  documents: z.array(z.string().url()).optional(),
});

export const orderSchema = z.object({
  listing: z.string().min(1),
  shippingAddress: z.string().optional(),
});

export const paymentSchema = z.object({
  orderId: z.string().min(1),
  provider: z.enum(["stripe", "sslcommerz"]),
  transactionId: z.string().optional(),
});

export const paymentCallbackSchema = z.object({
  provider: z.enum(["stripe", "sslcommerz"]),
  transactionId: z.string().min(1),
  signature: z.string().min(1),
});
