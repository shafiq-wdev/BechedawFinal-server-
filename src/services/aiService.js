import { GoogleGenerativeAI } from "@google/generative-ai";
import Listing from "../models/Listing.js";
import Category from "../models/Category.js";

const MAX_LISTINGS = 25;

const getContext = async () => {
  const [listings, categories] = await Promise.all([
    Listing.find({ status: "approved", deletedAt: null })
      .select("title price category condition location")
      .limit(MAX_LISTINGS)
      .lean(),
    Category.find({ isActive: true }).select("name slug").lean(),
  ]);

  return {
    categories: categories.map((c) => ({ name: c.name, slug: c.slug })),
    listings: listings.map((l) => ({
      id: String(l._id),
      title: l.title,
      price: l.price,
      category: l.category?.name || null,
      condition: l.condition,
      location: l.location || null,
    })),
  };
};

const fallback = (context, reason) => ({
  source: "fallback",
  reason,
  recommendations: context.listings.slice(0, 5).map((l) => ({
    id: l.id,
    title: l.title,
    price: l.price,
    category: l.category,
  })),
});

export const recommend = async (userQuery) => {
  const apiKey = process.env.GEMINI_API_KEY;
  const context = await getContext();
  if (!apiKey) return { ...fallback(context, "AI not configured"), context };

  try {
    const ai = new GoogleGenerativeAI(apiKey);
    const model = ai.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = [
      "You recommend real marketplace items only.",
      "Use ONLY the listings and categories below. Never invent, estimate, or change prices, stock, availability, or details.",
      "Return at most 5 recommendations. If none fit, say no recommendations.",
      "Each recommendation: id, title, price, category.",
      "",
      `User request: ${userQuery}`,
      "",
      `Categories: ${JSON.stringify(context.categories)}`,
      `Listings: ${JSON.stringify(context.listings)}`,
    ].join("\n");

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    return {
      source: "gemini",
      recommendations: text,
      context: { categories: context.categories, count: context.listings.length },
    };
  } catch (err) {
    const reason = err?.status === 429 || /quota|rate limit/i.test(err?.message || "")
      ? "AI quota exceeded"
      : "AI unavailable";
    return { ...fallback(context, reason), context: { categories: context.categories, count: context.listings.length } };
  }
};
