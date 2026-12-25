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
  page: z.coerce.number().optional(),
  limit: z.coerce.number().optional(),
});
