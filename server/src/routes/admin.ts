import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { authenticate, requireAdmin } from "../lib/auth.js";
import { fail, ok } from "../lib/http.js";
import { BUNDLE_CATEGORIES, ORDER_STATUSES } from "../lib/constants.js";

export const adminRouter = Router();

adminRouter.use(authenticate, requireAdmin);

// ---- Analytics ----
adminRouter.get("/stats", async (_req, res) => {
  const [userCount, orderCount, bundleCount, networkCount, revenueAgg, ordersByStatus, recentOrders] =
    await Promise.all([
      prisma.user.count(),
      prisma.order.count(),
      prisma.bundle.count(),
      prisma.network.count(),
      prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: { status: "COMPLETED" },
      }),
      prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
        include: { items: true, user: { select: { name: true, email: true } } },
      }),
    ]);

  const topBundles = await prisma.orderItem.groupBy({
    by: ["bundleName", "networkName"],
    _sum: { quantity: true },
    orderBy: { _sum: { quantity: "desc" } },
    take: 5,
  });

  return ok(res, {
    userCount,
    orderCount,
    bundleCount,
    networkCount,
    revenue: revenueAgg._sum.totalAmount ?? 0,
    ordersByStatus: ordersByStatus.map((o) => ({
      status: o.status,
      count: o._count._all,
    })),
    topBundles: topBundles.map((t) => ({
      bundleName: t.bundleName,
      networkName: t.networkName,
      sold: t._sum.quantity ?? 0,
    })),
    recentOrders,
  });
});

// ---- Bundles management ----
adminRouter.get("/bundles", async (_req, res) => {
  const bundles = await prisma.bundle.findMany({
    orderBy: { createdAt: "desc" },
    include: { network: true },
  });
  return ok(res, bundles);
});

const bundleSchema = z.object({
  networkId: z.string().min(1),
  name: z.string().min(2),
  category: z.enum(BUNDLE_CATEGORIES),
  dataAmountMb: z.number().int().min(0),
  validityDays: z.number().int().min(1),
  price: z.number().min(0),
  description: z.string().optional(),
  isPopular: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

adminRouter.post("/bundles", async (req, res) => {
  const parsed = bundleSchema.safeParse(req.body);
  if (!parsed.success) {
    return fail(res, 400, parsed.error.issues[0]?.message ?? "Invalid bundle");
  }
  const network = await prisma.network.findUnique({
    where: { id: parsed.data.networkId },
  });
  if (!network) return fail(res, 400, "Network not found");
  const bundle = await prisma.bundle.create({ data: parsed.data });
  return ok(res, bundle, 201);
});

adminRouter.patch("/bundles/:id", async (req, res) => {
  const parsed = bundleSchema.partial().safeParse(req.body);
  if (!parsed.success) return fail(res, 400, "Invalid bundle");
  try {
    const bundle = await prisma.bundle.update({
      where: { id: req.params.id },
      data: parsed.data,
    });
    return ok(res, bundle);
  } catch {
    return fail(res, 404, "Bundle not found");
  }
});

adminRouter.delete("/bundles/:id", async (req, res) => {
  try {
    await prisma.bundle.delete({ where: { id: req.params.id } });
    return ok(res, { success: true });
  } catch {
    return fail(res, 404, "Bundle not found");
  }
});

// ---- Networks management ----
adminRouter.get("/networks", async (_req, res) => {
  const networks = await prisma.network.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { bundles: true } } },
  });
  return ok(res, networks);
});

const networkSchema = z.object({
  name: z.string().min(2),
  slug: z
    .string()
    .min(2)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers or dashes"),
  code: z.string().optional(),
  color: z.string().optional(),
  logoText: z.string().optional(),
  isActive: z.boolean().optional(),
});

adminRouter.post("/networks", async (req, res) => {
  const parsed = networkSchema.safeParse(req.body);
  if (!parsed.success) {
    return fail(res, 400, parsed.error.issues[0]?.message ?? "Invalid network");
  }
  const existing = await prisma.network.findUnique({
    where: { slug: parsed.data.slug },
  });
  if (existing) return fail(res, 409, "A network with this slug already exists");
  const network = await prisma.network.create({ data: parsed.data });
  return ok(res, network, 201);
});

adminRouter.patch("/networks/:id", async (req, res) => {
  const parsed = networkSchema.partial().safeParse(req.body);
  if (!parsed.success) return fail(res, 400, "Invalid network");
  try {
    const network = await prisma.network.update({
      where: { id: req.params.id },
      data: parsed.data,
    });
    return ok(res, network);
  } catch {
    return fail(res, 404, "Network not found");
  }
});

// ---- Orders management ----
adminRouter.get("/orders", async (req, res) => {
  const { status } = req.query;
  const orders = await prisma.order.findMany({
    where:
      typeof status === "string" && status ? { status: status.toUpperCase() } : {},
    orderBy: { createdAt: "desc" },
    include: { items: true, user: { select: { name: true, email: true } } },
  });
  return ok(res, orders);
});

const orderStatusSchema = z.object({ status: z.enum(ORDER_STATUSES) });

adminRouter.patch("/orders/:id", async (req, res) => {
  const parsed = orderStatusSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, 400, "Invalid status");
  try {
    const order = await prisma.order.update({
      where: { id: req.params.id },
      data: { status: parsed.data.status },
      include: { items: true },
    });
    return ok(res, order);
  } catch {
    return fail(res, 404, "Order not found");
  }
});

// ---- Users management ----
adminRouter.get("/users", async (_req, res) => {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      walletBalance: true,
      isActive: true,
      createdAt: true,
      _count: { select: { orders: true } },
    },
  });
  return ok(res, users);
});

const userUpdateSchema = z.object({
  role: z.enum(["USER", "ADMIN"]).optional(),
  isActive: z.boolean().optional(),
});

adminRouter.patch("/users/:id", async (req, res) => {
  const parsed = userUpdateSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, 400, "Invalid input");
  if (req.params.id === req.user!.id) {
    return fail(res, 400, "You cannot modify your own admin account");
  }
  try {
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: parsed.data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
      },
    });
    return ok(res, user);
  } catch {
    return fail(res, 404, "User not found");
  }
});

// ---- Transactions ----
adminRouter.get("/transactions", async (_req, res) => {
  const transactions = await prisma.transaction.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { user: { select: { name: true, email: true } } },
  });
  return ok(res, transactions);
});
