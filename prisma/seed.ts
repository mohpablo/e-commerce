import { auth } from "@/lib/auth";
import { prisma } from "../lib/prisma";
import { randomUUID } from "node:crypto";
import { deleteObject, uploadObject } from "../lib/storage";

import {
  OrderStatus,
  PaymentStatus,
  UserRole,
} from "../lib/generated/prisma/client";

function getSeedImageUrl(sourceUrl: string) {
  const url = new URL(sourceUrl);

  url.searchParams.set("fit", "crop");
  url.searchParams.set("w", "1200");
  url.searchParams.set("q", "80");
  url.searchParams.set("fm", "jpg");

  return url.toString();
}

async function uploadSeedImage(sourceUrl: string, key: string) {
  const response = await fetch(getSeedImageUrl(sourceUrl));

  if (!response.ok) {
    throw new Error(`Failed to download image: ${sourceUrl}`);
  }

  const contentType = response.headers.get("content-type")?.split(";")[0];

  if (contentType !== "image/jpeg") {
    throw new Error(`Expected JPEG image but received: ${contentType}`);
  }

  const buffer = new Uint8Array(await response.arrayBuffer());

  await uploadObject(key, buffer, contentType);
}

const categories = [
  {
    name: "Electronics",
    slug: "electronics",
    description:
      "Everyday technology, audio gear, accessories, and smart devices.",
  },
  {
    name: "Clothing",
    slug: "clothing",
    description: "Modern everyday clothing designed for comfort and style.",
  },
  {
    name: "Footwear",
    slug: "footwear",
    description:
      "Sneakers and everyday footwear for work, weekends, and everything between.",
  },
  {
    name: "Home & Living",
    slug: "home-living",
    description:
      "Thoughtful pieces to make your home more comfortable and functional.",
  },
  {
    name: "Accessories",
    slug: "accessories",
    description: "Practical and stylish accessories for everyday life.",
  },
  {
    name: "Beauty",
    slug: "beauty",
    description: "Simple skincare and self-care essentials.",
  },
  {
    name: "Sports & Fitness",
    slug: "sports-fitness",
    description:
      "Gear and accessories for active lifestyles and everyday workouts.",
  },
  {
    name: "Bags",
    slug: "bags",
    description:
      "Functional bags for commuting, travel, school, and everyday use.",
  },
];

const products = [
  // =========================================================
  // ELECTRONICS
  // =========================================================
  {
    name: "Studio Wireless Headphones",
    slug: "studio-wireless-headphones",
    description:
      "Comfortable wireless headphones with rich sound, soft ear cushions, and a clean minimalist design.",
    price: "129.99",
    stock: 42,
    categorySlug: "electronics",
    images: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e",
      "https://images.unsplash.com/photo-1484704849700-f032a568e944",
    ],
  },
  {
    name: "Portable Bluetooth Speaker",
    slug: "portable-bluetooth-speaker",
    description:
      "Compact wireless speaker with clear sound and a portable design for your room, desk, or weekend trips.",
    price: "79.99",
    stock: 35,
    categorySlug: "electronics",
    images: [
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1",
      "https://images.unsplash.com/photo-1589003077984-894e133dabab",
    ],
  },
  {
    name: "Mechanical Keyboard",
    slug: "mechanical-keyboard",
    description:
      "A compact mechanical keyboard with a satisfying tactile feel and a clean desk-friendly design.",
    price: "94.99",
    stock: 28,
    categorySlug: "electronics",
    images: [
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3",
      "https://images.unsplash.com/photo-1595225476474-87563907a212",
    ],
  },
  {
    name: "Minimal Desk Lamp",
    slug: "minimal-desk-lamp",
    description:
      "Modern adjustable desk lamp that brings focused lighting to your workspace.",
    price: "54.99",
    stock: 31,
    categorySlug: "electronics",
    images: [
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c",
      "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15",
    ],
  },

  // =========================================================
  // CLOTHING
  // =========================================================
  {
    name: "Classic Cotton T-Shirt",
    slug: "classic-cotton-t-shirt",
    description:
      "A versatile everyday cotton T-shirt with a comfortable regular fit and timeless look.",
    price: "24.99",
    stock: 85,
    categorySlug: "clothing",
    images: [
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab",
      "https://images.unsplash.com/photo-1503341504253-dff4815485f1",
    ],
  },
  {
    name: "Relaxed Overshirt",
    slug: "relaxed-overshirt",
    description:
      "A lightweight overshirt designed for easy layering throughout the year.",
    price: "59.99",
    stock: 46,
    categorySlug: "clothing",
    images: [
      "https://images.unsplash.com/photo-1596755389378-c31d21fd1273",
      "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf",
    ],
  },
  {
    name: "Everyday Hoodie",
    slug: "everyday-hoodie",
    description:
      "Soft everyday hoodie with a relaxed silhouette and comfortable brushed interior.",
    price: "64.99",
    stock: 52,
    categorySlug: "clothing",
    images: [
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7",
      "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633",
    ],
  },
  {
    name: "Lightweight Jacket",
    slug: "lightweight-jacket",
    description:
      "A clean lightweight jacket made for transitional weather and everyday layering.",
    price: "89.99",
    stock: 24,
    categorySlug: "clothing",
    images: [
      "https://images.unsplash.com/photo-1551028719-00167b16eac5",
      "https://images.unsplash.com/photo-1551028719-00167b16eac5",
    ],
  },

  // =========================================================
  // FOOTWEAR
  // =========================================================
  {
    name: "Classic White Sneakers",
    slug: "classic-white-sneakers",
    description:
      "Clean low-top sneakers with a versatile silhouette that works with everyday outfits.",
    price: "89.99",
    stock: 38,
    categorySlug: "footwear",
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff",
      "https://images.unsplash.com/photo-1549298916-b41d501d3772",
    ],
  },
  {
    name: "Everyday Running Shoes",
    slug: "everyday-running-shoes",
    description:
      "Lightweight running shoes designed for comfortable everyday movement and training.",
    price: "109.99",
    stock: 29,
    categorySlug: "footwear",
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff",
      "https://images.unsplash.com/photo-1552346154-21d32810aba3",
    ],
  },
  {
    name: "Canvas Low Tops",
    slug: "canvas-low-tops",
    description: "Simple canvas sneakers with a timeless low-top profile.",
    price: "54.99",
    stock: 61,
    categorySlug: "footwear",
    images: [
      "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77",
      "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77",
    ],
  },

  // =========================================================
  // HOME & LIVING
  // =========================================================
  {
    name: "Ceramic Coffee Mug",
    slug: "ceramic-coffee-mug",
    description:
      "Minimal ceramic mug with a comfortable handle and timeless everyday design.",
    price: "18.99",
    stock: 73,
    categorySlug: "home-living",
    images: [
      "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d",
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085",
    ],
  },
  {
    name: "Minimal Table Clock",
    slug: "minimal-table-clock",
    description:
      "Simple modern table clock designed to complement a clean desk or bedside table.",
    price: "32.99",
    stock: 34,
    categorySlug: "home-living",
    images: [
      "https://images.unsplash.com/photo-1508057198894-247b23fe5ade",
      "https://images.unsplash.com/photo-1495360010541-f48722b34f7d",
    ],
  },
  {
    name: "Soft Knit Throw",
    slug: "soft-knit-throw",
    description:
      "Soft textured throw blanket for adding warmth and comfort to your living space.",
    price: "49.99",
    stock: 27,
    categorySlug: "home-living",
    images: [
      "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2",
      "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2",
    ],
  },

  // =========================================================
  // ACCESSORIES
  // =========================================================
  {
    name: "Minimal Leather Wallet",
    slug: "minimal-leather-wallet",
    description:
      "Slim everyday wallet with a clean profile and enough space for essential cards and cash.",
    price: "44.99",
    stock: 48,
    categorySlug: "accessories",
    images: [
      "https://images.unsplash.com/photo-1627123424574-724758594e93",
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62",
    ],
  },
  {
    name: "Classic Sunglasses",
    slug: "classic-sunglasses",
    description:
      "Timeless sunglasses with a versatile frame designed for everyday wear.",
    price: "39.99",
    stock: 56,
    categorySlug: "accessories",
    images: [
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083",
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083",
    ],
  },
  {
    name: "Everyday Watch",
    slug: "everyday-watch",
    description:
      "Minimal everyday watch with a clean dial and understated design.",
    price: "119.99",
    stock: 19,
    categorySlug: "accessories",
    images: [
      "https://images.unsplash.com/photo-1524805444758-089113d48a6d",
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30",
    ],
  },

  // =========================================================
  // BEAUTY
  // =========================================================
  {
    name: "Daily Face Cleanser",
    slug: "daily-face-cleanser",
    description:
      "Gentle daily cleanser designed to leave skin feeling fresh and comfortable.",
    price: "22.99",
    stock: 64,
    categorySlug: "beauty",
    images: [
      "https://images.unsplash.com/photo-1556228578-8c89e6adf883",
      "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908",
    ],
  },
  {
    name: "Hydrating Face Cream",
    slug: "hydrating-face-cream",
    description:
      "Lightweight moisturizing cream for a simple everyday skincare routine.",
    price: "29.99",
    stock: 45,
    categorySlug: "beauty",
    images: [
      "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd",
      "https://images.unsplash.com/photo-1620916566398-39f1143ab7be",
    ],
  },
  {
    name: "Aromatic Candle",
    slug: "aromatic-candle",
    description:
      "A softly scented candle designed to create a calm atmosphere at home.",
    price: "26.99",
    stock: 39,
    categorySlug: "beauty",
    images: [
      "https://images.unsplash.com/photo-1603006905003-be475563bc59",
      "https://images.unsplash.com/photo-1603006905003-be475563bc59",
    ],
  },

  // =========================================================
  // SPORTS & FITNESS
  // =========================================================
  {
    name: "Insulated Water Bottle",
    slug: "insulated-water-bottle",
    description:
      "Reusable insulated bottle designed to keep drinks cool during workouts and daily commutes.",
    price: "34.99",
    stock: 72,
    categorySlug: "sports-fitness",
    images: [
      "https://images.unsplash.com/photo-1602143407151-7111542de6e8",
      "https://images.unsplash.com/photo-1523362628745-0c100150b504",
    ],
  },
  {
    name: "Training Duffel Bag",
    slug: "training-duffel-bag",
    description:
      "Spacious duffel bag with practical compartments for gym sessions and short trips.",
    price: "69.99",
    stock: 26,
    categorySlug: "sports-fitness",
    images: [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62",
      "https://images.unsplash.com/photo-1556906781-9a412961c28c",
    ],
  },
  {
    name: "Yoga Mat",
    slug: "yoga-mat",
    description:
      "Comfortable non-slip exercise mat suitable for stretching, yoga, and home workouts.",
    price: "39.99",
    stock: 41,
    categorySlug: "sports-fitness",
    images: [
      "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f",
      "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f",
    ],
  },

  // =========================================================
  // BAGS
  // =========================================================
  {
    name: "Everyday Backpack",
    slug: "everyday-backpack",
    description:
      "Clean everyday backpack with enough room for your laptop, accessories, and daily essentials.",
    price: "74.99",
    stock: 37,
    categorySlug: "bags",
    images: [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62",
      "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3",
    ],
  },
  {
    name: "Canvas Tote Bag",
    slug: "canvas-tote-bag",
    description:
      "Durable canvas tote with a simple silhouette for everyday shopping and carrying essentials.",
    price: "29.99",
    stock: 68,
    categorySlug: "bags",
    images: [
      "https://images.unsplash.com/photo-1544816155-12df9643f363",
      "https://images.unsplash.com/photo-1590874103328-eac38a683ce7",
    ],
  },
  {
    name: "Travel Weekender",
    slug: "travel-weekender",
    description:
      "Spacious weekender bag designed for short trips, overnight stays, and weekend adventures.",
    price: "99.99",
    stock: 18,
    categorySlug: "bags",
    images: [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62",
      "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d",
    ],
  },
];

const DAY = 24 * 60 * 60 * 1000;

const customerSeeds = [
  { name: "Ahmed Hassan", email: "customer01@example.com", daysAgo: 1 },
  { name: "Omar Ali", email: "customer02@example.com", daysAgo: 3 },
  { name: "Sara Mohamed", email: "customer03@example.com", daysAgo: 6 },
  { name: "Youssef Samir", email: "customer04@example.com", daysAgo: 9 },
  { name: "Mariam Adel", email: "customer05@example.com", daysAgo: 12 },
  { name: "Karim Mostafa", email: "customer06@example.com", daysAgo: 15 },
  { name: "Nour Ahmed", email: "customer07@example.com", daysAgo: 18 },
  { name: "Ali Mahmoud", email: "customer08@example.com", daysAgo: 21 },
  { name: "Laila Hassan", email: "customer09@example.com", daysAgo: 25 },
  { name: "Ziad Ibrahim", email: "customer10@example.com", daysAgo: 28 },

  { name: "Mona Tarek", email: "customer11@example.com", daysAgo: 32 },
  { name: "Yara Khaled", email: "customer12@example.com", daysAgo: 35 },
  { name: "Adam Hany", email: "customer13@example.com", daysAgo: 39 },
  { name: "Salma Nabil", email: "customer14@example.com", daysAgo: 43 },
  { name: "Hassan Mostafa", email: "customer15@example.com", daysAgo: 48 },
  { name: "Farida Amr", email: "customer16@example.com", daysAgo: 55 },
];

const orderSeeds = [
  {
    daysAgo: 0.2,
    status: OrderStatus.PENDING,
    paymentStatus: PaymentStatus.PENDING,
    items: [
      { slug: "mechanical-keyboard", quantity: 1 },
      { slug: "studio-wireless-headphones", quantity: 1 },
    ],
  },
  {
    daysAgo: 1,
    status: OrderStatus.DELIVERED,
    paymentStatus: PaymentStatus.SUCCESS,
    items: [
      { slug: "mechanical-keyboard", quantity: 2 },
      { slug: "portable-bluetooth-speaker", quantity: 1 },
    ],
  },
  {
    daysAgo: 2,
    status: OrderStatus.PROCESSING,
    paymentStatus: PaymentStatus.SUCCESS,
    items: [
      { slug: "classic-white-sneakers", quantity: 1 },
      { slug: "everyday-hoodie", quantity: 2 },
    ],
  },
  {
    daysAgo: 3,
    status: OrderStatus.SHIPPED,
    paymentStatus: PaymentStatus.SUCCESS,
    items: [
      { slug: "portable-bluetooth-speaker", quantity: 2 },
      { slug: "minimal-desk-lamp", quantity: 1 },
    ],
  },
  {
    daysAgo: 4,
    status: OrderStatus.PENDING,
    paymentStatus: PaymentStatus.PENDING,
    items: [
      { slug: "studio-wireless-headphones", quantity: 1 },
      { slug: "everyday-backpack", quantity: 1 },
    ],
  },
  {
    daysAgo: 5,
    status: OrderStatus.CANCELLED,
    paymentStatus: PaymentStatus.FAILED,
    items: [{ slug: "mechanical-keyboard", quantity: 1 }],
  },
  {
    daysAgo: 7,
    status: OrderStatus.DELIVERED,
    paymentStatus: PaymentStatus.SUCCESS,
    items: [
      { slug: "ceramic-coffee-mug", quantity: 3 },
      { slug: "studio-wireless-headphones", quantity: 1 },
    ],
  },
  {
    daysAgo: 9,
    status: OrderStatus.PENDING,
    paymentStatus: PaymentStatus.PENDING,
    items: [{ slug: "mechanical-keyboard", quantity: 1 }],
  },
  {
    daysAgo: 12,
    status: OrderStatus.PROCESSING,
    paymentStatus: PaymentStatus.SUCCESS,
    items: [{ slug: "mechanical-keyboard", quantity: 2 }],
  },
  {
    daysAgo: 16,
    status: OrderStatus.SHIPPED,
    paymentStatus: PaymentStatus.SUCCESS,
    items: [
      { slug: "everyday-running-shoes", quantity: 2 },
      { slug: "yoga-mat", quantity: 1 },
    ],
  },
  {
    daysAgo: 22,
    status: OrderStatus.DELIVERED,
    paymentStatus: PaymentStatus.SUCCESS,
    items: [
      { slug: "everyday-backpack", quantity: 2 },
      { slug: "training-duffel-bag", quantity: 1 },
    ],
  },
  {
    daysAgo: 28,
    status: OrderStatus.CANCELLED,
    paymentStatus: PaymentStatus.FAILED,
    items: [{ slug: "studio-wireless-headphones", quantity: 1 }],
  },

  // Previous 30-day period
  {
    daysAgo: 32,
    status: OrderStatus.DELIVERED,
    paymentStatus: PaymentStatus.SUCCESS,
    items: [
      { slug: "ceramic-coffee-mug", quantity: 1 },
      { slug: "insulated-water-bottle", quantity: 2 },
    ],
  },
  {
    daysAgo: 36,
    status: OrderStatus.SHIPPED,
    paymentStatus: PaymentStatus.SUCCESS,
    items: [{ slug: "portable-bluetooth-speaker", quantity: 1 }],
  },
  {
    daysAgo: 43,
    status: OrderStatus.PROCESSING,
    paymentStatus: PaymentStatus.SUCCESS,
    items: [{ slug: "everyday-hoodie", quantity: 2 }],
  },
  {
    daysAgo: 52,
    status: OrderStatus.CANCELLED,
    paymentStatus: PaymentStatus.FAILED,
    items: [{ slug: "lightweight-jacket", quantity: 1 }],
  },
  {
    daysAgo: 57,
    status: OrderStatus.DELIVERED,
    paymentStatus: PaymentStatus.SUCCESS,
    items: [{ slug: "travel-weekender", quantity: 1 }],
  },
];

// Checks every unique seed image before anything is deleted or uploaded, and
// reports all broken URLs at once instead of failing on the first one.
async function verifySeedImages() {
  const urls = [...new Set(products.flatMap((product) => product.images))];

  const results = await Promise.all(
    urls.map(async (sourceUrl) => {
      try {
        const response = await fetch(getSeedImageUrl(sourceUrl));
        const contentType = response.headers
          .get("content-type")
          ?.split(";")[0];

        await response.body?.cancel();

        if (!response.ok) return `${sourceUrl} (HTTP ${response.status})`;
        if (contentType !== "image/jpeg") {
          return `${sourceUrl} (content-type: ${contentType})`;
        }

        return null;
      } catch (error) {
        const reason =
          error instanceof Error ? error.message : "request failed";
        return `${sourceUrl} (${reason})`;
      }
    }),
  );

  const failed = results.filter((result): result is string => result !== null);

  if (failed.length > 0) {
    throw new Error(
      `These seed images could not be downloaded:\n${failed.join("\n")}`,
    );
  }

  console.log(`✓ Verified ${urls.length} seed images`);
}

async function prepareSeedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password?.trim()) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD before running the seed.");
  }
  if (customerSeeds.some((customer) => customer.email === email)) {
    throw new Error("ADMIN_EMAIL is reserved for a demo customer. Choose a different email.");
  }

  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { role: true },
  });

  if (existingUser) {
    if (existingUser.role !== UserRole.ADMIN) {
      throw new Error("ADMIN_EMAIL belongs to an existing non-admin account. Choose a different email.");
    }
    console.log("✓ Seed admin already exists");
    return null;
  }

  return { email, password };
}

async function seedAdmin({ email, password }: { email: string; password: string }) {
  const { user } = await auth.api.signUpEmail({
    body: {
      name: "Admin User",
      email,
      password,
    },
  });

  await prisma.user.update({
    where: { id: user.id },
    data: {
      role: "ADMIN",
      emailVerified: true,
    },
  });

  console.log("✓ Seed admin created");
}

async function main() {
  const admin = await prepareSeedAdmin();

  // Fail fast, before anything is deleted, if any source image is broken.
  await verifySeedImages();
  if (admin) await seedAdmin(admin);

  // Delete existing product image files from the bucket first, while the
  // ProductImage rows (and their keys) still exist. If this fails, the seed
  // aborts before any database data is removed.
  const existingImages = await prisma.productImage.findMany({
    select: { key: true },
  });

  await Promise.all(existingImages.map((img) => deleteObject(img.key)));

  console.log(`🗑️ Deleted ${existingImages.length} images from storage`);

  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();

  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();

  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();

  console.log("🗑️ Existing data cleared");

  console.log("🌱 Starting database seed...");

  // ---------------------------------------------------------
  // Categories
  // ---------------------------------------------------------

  const categoryMap = new Map<string, string>();

  for (const category of categories) {
    const createdCategory = await prisma.category.upsert({
      where: {
        slug: category.slug,
      },
      update: {
        name: category.name,
        description: category.description,
      },
      create: category,
    });

    categoryMap.set(category.slug, createdCategory.id);
  }

  console.log(`✓ Seeded ${categories.length} categories`);

  // ---------------------------------------------------------
  // Products
  // ---------------------------------------------------------

  for (const product of products) {
    const categoryId = categoryMap.get(product.categorySlug);

    if (!categoryId) {
      throw new Error(
        `Category "${product.categorySlug}" not found for product "${product.name}"`,
      );
    }

    const createdProduct = await prisma.product.upsert({
      where: {
        slug: product.slug,
      },
      update: {
        name: product.name,
        description: product.description,
        price: product.price,
        stock: product.stock,
        categoryId,
      },
      create: {
        name: product.name,
        slug: product.slug,
        description: product.description,
        price: product.price,
        stock: product.stock,
        categoryId,
      },
    });

    // Keep image seeding idempotent.
    //
    // We replace the product's existing seeded images so running
    // the seed multiple times doesn't create duplicates.
    await prisma.productImage.deleteMany({
      where: {
        productId: createdProduct.id,
      },
    });

    const imageRecords = await Promise.all(
      product.images.map(async (sourceUrl, index) => {
        const key = `products/${product.slug}/${index + 1}.jpg`;

        // Upload the actual image to Neon Object Storage.
        await uploadSeedImage(sourceUrl, key);

        return {
          key,
          alt: `${product.name} product image ${index + 1}`,
          position: index,
          productId: createdProduct.id,
        };
      }),
    );

    await prisma.productImage.createMany({
      data: imageRecords,
    });
  }

  console.log(`✓ Seeded ${products.length} products`);

  // ---------------------------------------------------------
  // Customers
  // ---------------------------------------------------------

  const customers = await Promise.all(
    customerSeeds.map((customer) => {
      const createdAt = new Date(Date.now() - customer.daysAgo * DAY);

      return prisma.user.upsert({
        where: {
          email: customer.email,
        },
        update: {
          name: customer.name,
          role: UserRole.USER,
          emailVerified: true,
          createdAt,
        },
        create: {
          id: randomUUID(),
          name: customer.name,
          email: customer.email,
          emailVerified: true,
          role: UserRole.USER,
          createdAt,
        },
      });
    }),
  );

  console.log(`✓ Seeded ${customers.length} customers`);

  // ---------------------------------------------------------
  // Orders and Payments
  // ---------------------------------------------------------

  const dbProducts = await prisma.product.findMany({
    select: {
      id: true,
      name: true,
      slug: true,
      price: true,
    },
  });

  const productMap = new Map(
    dbProducts.map((product) => [product.slug, product]),
  );

  for (const [index, seed] of orderSeeds.entries()) {
    const customer = customers[index % customers.length];

    const createdAt = new Date(Date.now() - seed.daysAgo * DAY);

    const items = seed.items.map((item) => {
      const product = productMap.get(item.slug);

      if (!product) {
        throw new Error(`Product not found: ${item.slug}`);
      }

      const unitPriceCents = Math.round(Number(product.price) * 100);

      const itemTotalCents = unitPriceCents * item.quantity;

      return {
        productId: product.id,
        productName: product.name,
        unitPrice: (unitPriceCents / 100).toFixed(2),
        quantity: item.quantity,
        subtotal: (itemTotalCents / 100).toFixed(2),
        itemTotalCents,
      };
    });

    const subtotalCents = items.reduce(
      (sum, item) => sum + item.itemTotalCents,
      0,
    );

    const shippingCents = 0;
    const totalCents = subtotalCents + shippingCents;

    await prisma.order.create({
      data: {
        userId: customer.id,

        status: seed.status,

        subtotal: (subtotalCents / 100).toFixed(2),
        shippingCost: (shippingCents / 100).toFixed(2),
        total: (totalCents / 100).toFixed(2),

        shippingName: customer.name,
        shippingEmail: customer.email,
        shippingPhone: `+20100000${String(index + 1).padStart(4, "0")}`,
        shippingAddress: `${index + 1} Seed Street, New Cairo`,
        shippingCity: "Cairo",

        createdAt,

        items: {
          create: items.map((item) => ({
            productId: item.productId,
            productName: item.productName,
            unitPrice: item.unitPrice,
            quantity: item.quantity,
            subtotal: item.subtotal,
          })),
        },

        payments: {
          create: {
            paymobTransactionId: `seed-txn-${randomUUID()}`,
            paymobOrderId: `seed-order-${randomUUID()}`,

            amountCents: totalCents,
            currency: "EGP",
            status: seed.paymentStatus,

            paymentMethod: "card",

            createdAt,
          },
        },
      },
    });
  }

  console.log(`✓ Seeded ${orderSeeds.length} orders and payments`);

  // ---------------------------------------------------------
  // Summary
  // ---------------------------------------------------------

  const categoryCount = await prisma.category.count();
  const productCount = await prisma.product.count();
  const imageCount = await prisma.productImage.count();
  const orderCount = await prisma.order.count();
  const paymentCount = await prisma.payment.count();

  console.log("");
  console.log("🎉 Database seed completed!");
  console.log(`   Categories: ${categoryCount}`);
  console.log(`   Products:   ${productCount}`);
  console.log(`   Images:     ${imageCount}`);
  console.log(`   Customers:  ${customers.length}`);
  console.log(`   Orders:     ${orderCount}`);
  console.log(`   Payments:   ${paymentCount}`);
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:");
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
