import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "./models/User.js";
import Category from "./models/Category.js";
import Listing from "./models/Listing.js";

dotenv.config();

const CATEGORIES = [
  { name: "Electronics", slug: "electronics", description: "Phones, laptops, gadgets and accessories" },
  { name: "Fashion", slug: "fashion", description: "Clothing, shoes, bags and accessories" },
  { name: "Home & Living", slug: "home-living", description: "Furniture, decor, kitchen and home essentials" },
  { name: "Books", slug: "books", description: "Novels, textbooks, comics and stationery" },
  { name: "Sports & Outdoors", slug: "sports", description: "Fitness gear, bikes, sports equipment" },
  { name: "Vehicles", slug: "vehicles", description: "Cars, bikes, parts and accessories" },
];

const LISTINGS = [
  {
    title: "iPhone 13 - 128GB - Excellent Condition",
    description: "Factory unlocked iPhone 13 in excellent condition. Battery health 92%. Comes with original box and charger.",
    price: 45000,
    condition: "used",
    location: "Dhaka, Bangladesh",
    categorySlug: "electronics",
    images: ["https://images.unsplash.com/photo-1510557880182-3d443c14ae5c?w=800&q=80", "https://images.unsplash.com/photo-1556656792-7736e568679b?w=800&q=80"],
  },
  {
    title: "Nike Air Max Running Shoes - Size 9",
    description: "Brand new Nike Air Max running shoes, barely worn. Comfortable for daily use and workouts.",
    price: 3200,
    condition: "new",
    location: "Chittagong, Bangladesh",
    categorySlug: "fashion",
    images: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80", "https://images.unsplash.com/photo-1608235593879-2896fec63428?w=800&q=80"],
  },
  {
    title: "Wooden Dining Table Set - 6 Chairs",
    description: "Solid wood dining table with 6 chairs. Great condition, smoke-free home. Pickup only.",
    price: 18000,
    condition: "used",
    location: "Sylhet, Bangladesh",
    categorySlug: "home-living",
    images: ["https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80", "https://images.unsplash.com/photo-1533097727277-2b90d4876fbc?w=800&q=80"],
  },
  {
    title: "Harry Potter Complete Box Set (7 Books)",
    description: "Complete Harry Potter paperback box set. Like new, never read. Perfect for collectors.",
    price: 2500,
    condition: "new",
    location: "Dhaka, Bangladesh",
    categorySlug: "books",
    images: ["https://images.unsplash.com/photo-1544947951-f9676b2053a6?w=800&q=80", "https://images.unsplash.com/photo-1507842217129-2e97c6cf4466?w=800&q=80"],
  },
  {
    title: "Mountain Bike - 21 Speed - Good Condition",
    description: "Sturdy mountain bike with 21 speeds. Serviced recently, ready to ride. Great for trails.",
    price: 8500,
    condition: "used",
    location: "Rajshahi, Bangladesh",
    categorySlug: "sports",
    images: ["https://images.unsplash.com/photo-1532342396343-069228f32081?w=800&q=80", "https://images.unsplash.com/photo-1497033565125-798168d2903a?w=800&q=80"],
  },
  {
    title: "Honda CG 125 - 2018 Model",
    description: "Well-maintained Honda CG 125 motorcycle. New tires, recent service. All documents included.",
    price: 85000,
    condition: "used",
    location: "Khulna, Bangladesh",
    categorySlug: "vehicles",
    images: ["https://images.unsplash.com/photo-1558981806-ec5177fe81ca?w=800&q=80", "https://images.unsplash.com/photo-1563341303-1124979137d7?w=800&q=80"],
  },
  {
    title: "Sony WH-1000XM4 Headphones",
    description: "Sony noise-cancelling wireless headphones. Excellent sound quality, like new with case.",
    price: 16000,
    condition: "used",
    location: "Dhaka, Bangladesh",
    categorySlug: "electronics",
    images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80", "https://images.unsplash.com/photo-1583394838336-acd677ed66f1?w=800&q=80"],
  },
  {
    title: "Leather Handbag - Vintage Brown",
    description: "Genuine leather vintage handbag. Spacious and stylish for everyday use.",
    price: 2200,
    condition: "used",
    location: "Chittagong, Bangladesh",
    categorySlug: "fashion",
    images: ["https://images.unsplash.com/photo-1553062393-6f1cf3f26e6e?w=800&q=80", "https://images.unsplash.com/photo-1584917875482-1b51f9c683c9?w=800&q=80"],
  },
  {
    title: "MacBook Air M1 - 256GB",
    description: "Apple MacBook Air with M1 chip, 8GB RAM, 256GB SSD. Perfect condition, barely used.",
    price: 72000,
    condition: "used",
    location: "Dhaka, Bangladesh",
    categorySlug: "electronics",
    images: ["https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80", "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=800&q=80"],
  },
  {
    title: "Programming Books Bundle",
    description: "Bundle of 5 programming books covering JavaScript, Python, React, and Node.js. Great for learners.",
    price: 1800,
    condition: "used",
    location: "Sylhet, Bangladesh",
    categorySlug: "books",
    images: ["https://images.unsplash.com/photo-1507842217227-852872a77570?w=800&q=80", "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800&q=80"],
  },
];

async function main() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB");

  await User.deleteMany({});
  await Category.deleteMany({});
  await Listing.deleteMany({});

  const categories = await Category.insertMany(CATEGORIES);
  console.log(`Seeded ${categories.length} categories`);

  const bySlug = Object.fromEntries(categories.map((c) => [c.slug, c._id]));

  const hash = (p) => bcrypt.hash(p, 10);

  const admin = await User.create({
    name: "Admin User",
    email: "admin@bechedaw.com",
    password: await hash("admin123"),
    role: "admin",
    sellerStatus: "approved",
  });
  const seller = await User.create({
    name: "Seller Demo",
    email: "seller@bechedaw.com",
    password: await hash("seller123"),
    role: "seller",
    sellerStatus: "approved",
  });
  const buyer = await User.create({
    name: "Buyer Demo",
    email: "buyer@bechedaw.com",
    password: await hash("buyer123"),
    role: "user",
  });
  console.log("Seeded users: admin, seller, buyer");

  const listings = [];
  for (let i = 0; i < LISTINGS.length; i++) {
    const l = LISTINGS[i];
    const sellerUser = i % 2 === 0 ? seller : buyer;
    listings.push({
      ...l,
      seller: sellerUser._id,
      category: bySlug[l.categorySlug],
      status: "approved",
      views: Math.floor(Math.random() * 500) + 50,
      featured: i < 3,
    });
  }
  await Listing.insertMany(listings);
  console.log(`Seeded ${listings.length} listings`);

  console.log("\nSeed complete. Test accounts:");
  console.log("  admin@bechedaw.com / admin123  (admin)");
  console.log("  seller@bechedaw.com / seller123 (seller)");
  console.log("  buyer@bechedaw.com / buyer123   (buyer)");

  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
