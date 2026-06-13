import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

type SeedBundle = {
  name: string;
  category: string;
  dataAmountMb: number;
  validityDays: number;
  price: number;
  description?: string;
  isPopular?: boolean;
};

const networks: {
  name: string;
  slug: string;
  code: string;
  color: string;
  logoText: string;
  bundles: SeedBundle[];
}[] = [
  {
    name: "MTN",
    slug: "mtn",
    code: "MTN",
    color: "#ffcc00",
    logoText: "MTN",
    bundles: [
      { name: "MTN Daily 100MB", category: "DAILY", dataAmountMb: 100, validityDays: 1, price: 1.5, description: "Light browsing for a day" },
      { name: "MTN Daily 500MB", category: "DAILY", dataAmountMb: 500, validityDays: 1, price: 3, isPopular: true },
      { name: "MTN Weekly 1GB", category: "WEEKLY", dataAmountMb: 1024, validityDays: 7, price: 8, isPopular: true },
      { name: "MTN Weekly 3GB", category: "WEEKLY", dataAmountMb: 3072, validityDays: 7, price: 18 },
      { name: "MTN Monthly 5GB", category: "MONTHLY", dataAmountMb: 5120, validityDays: 30, price: 45, isPopular: true },
      { name: "MTN Monthly 15GB", category: "MONTHLY", dataAmountMb: 15360, validityDays: 30, price: 100 },
      { name: "MTN Unlimited Night", category: "UNLIMITED", dataAmountMb: 0, validityDays: 1, price: 5, description: "Unlimited data 12am - 5am" },
      { name: "MTN Social Pack", category: "SOCIAL", dataAmountMb: 2048, validityDays: 7, price: 10, description: "WhatsApp, Facebook & Instagram" },
    ],
  },
  {
    name: "Telecel",
    slug: "telecel",
    code: "TEL",
    color: "#e60000",
    logoText: "TEL",
    bundles: [
      { name: "Telecel Daily 200MB", category: "DAILY", dataAmountMb: 200, validityDays: 1, price: 2 },
      { name: "Telecel Daily 1GB", category: "DAILY", dataAmountMb: 1024, validityDays: 1, price: 5, isPopular: true },
      { name: "Telecel Weekly 2GB", category: "WEEKLY", dataAmountMb: 2048, validityDays: 7, price: 12, isPopular: true },
      { name: "Telecel Monthly 8GB", category: "MONTHLY", dataAmountMb: 8192, validityDays: 30, price: 60 },
      { name: "Telecel Monthly 20GB", category: "MONTHLY", dataAmountMb: 20480, validityDays: 30, price: 120 },
      { name: "Telecel Social Pack", category: "SOCIAL", dataAmountMb: 1536, validityDays: 7, price: 9, description: "TikTok & YouTube optimized" },
    ],
  },
  {
    name: "AirtelTigo",
    slug: "airteltigo",
    code: "AT",
    color: "#0066cc",
    logoText: "AT",
    bundles: [
      { name: "AirtelTigo Daily 150MB", category: "DAILY", dataAmountMb: 150, validityDays: 1, price: 1.5 },
      { name: "AirtelTigo Daily 700MB", category: "DAILY", dataAmountMb: 700, validityDays: 1, price: 4, isPopular: true },
      { name: "AirtelTigo Weekly 1.5GB", category: "WEEKLY", dataAmountMb: 1536, validityDays: 7, price: 10 },
      { name: "AirtelTigo Monthly 6GB", category: "MONTHLY", dataAmountMb: 6144, validityDays: 30, price: 50, isPopular: true },
      { name: "AirtelTigo Monthly 12GB", category: "MONTHLY", dataAmountMb: 12288, validityDays: 30, price: 90 },
      { name: "AirtelTigo Unlimited Weekend", category: "UNLIMITED", dataAmountMb: 0, validityDays: 2, price: 12, description: "Unlimited Sat & Sun" },
    ],
  },
];

async function main() {
  console.log("Seeding database...");

  await prisma.transaction.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.bundle.deleteMany();
  await prisma.network.deleteMany();
  await prisma.user.deleteMany();

  for (const n of networks) {
    const network = await prisma.network.create({
      data: {
        name: n.name,
        slug: n.slug,
        code: n.code,
        color: n.color,
        logoText: n.logoText,
      },
    });
    await prisma.bundle.createMany({
      data: n.bundles.map((b) => ({ ...b, networkId: network.id })),
    });
    console.log(`  + ${n.name} with ${n.bundles.length} bundles`);
  }

  const adminPassword = await bcrypt.hash("admin1234", 10);
  const userPassword = await bcrypt.hash("user1234", 10);

  await prisma.user.create({
    data: {
      name: "Admin",
      email: "admin@databundlehub.com",
      phone: "0240000000",
      passwordHash: adminPassword,
      role: "ADMIN",
      walletBalance: 0,
    },
  });

  await prisma.user.create({
    data: {
      name: "Demo Customer",
      email: "demo@databundlehub.com",
      phone: "0551234567",
      passwordHash: userPassword,
      role: "USER",
      walletBalance: 100,
    },
  });

  console.log("Seed complete.");
  console.log("  Admin login: admin@databundlehub.com / admin1234");
  console.log("  Demo login:  demo@databundlehub.com / user1234");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
