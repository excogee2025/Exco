import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../lib/auth.js";
import { fail, genReference, ok } from "../lib/http.js";

export const ordersRouter = Router();

ordersRouter.use(authenticate);

const checkoutSchema = z.object({
  recipientPhone: z.string().min(7).max(20),
  paymentMethod: z.enum(["WALLET", "CARD", "MOMO"]).default("WALLET"),
  items: z
    .array(
      z.object({
        bundleId: z.string().min(1),
        quantity: z.number().int().min(1).max(20).default(1),
      }),
    )
    .min(1),
});

ordersRouter.post("/", async (req, res) => {
  const parsed = checkoutSchema.safeParse(req.body);
  if (!parsed.success) {
    return fail(res, 400, parsed.error.issues[0]?.message ?? "Invalid order");
  }
  const { recipientPhone, paymentMethod, items } = parsed.data;

  const bundleIds = items.map((i) => i.bundleId);
  const bundles = await prisma.bundle.findMany({
    where: { id: { in: bundleIds }, isActive: true },
    include: { network: true },
  });
  if (bundles.length !== new Set(bundleIds).size) {
    return fail(res, 400, "One or more bundles are unavailable");
  }

  const bundleMap = new Map(bundles.map((b) => [b.id, b]));
  let total = 0;
  const itemData = items.map((i) => {
    const b = bundleMap.get(i.bundleId)!;
    total += b.price * i.quantity;
    return {
      bundleId: b.id,
      bundleName: b.name,
      networkName: b.network.name,
      price: b.price,
      quantity: i.quantity,
    };
  });

  try {
    const order = await prisma.$transaction(async (tx) => {
      if (paymentMethod === "WALLET") {
        const user = await tx.user.findUnique({ where: { id: req.user!.id } });
        if (!user || user.walletBalance < total) {
          throw new Error("INSUFFICIENT_FUNDS");
        }
      }

      const created = await tx.order.create({
        data: {
          reference: genReference("ORD"),
          userId: req.user!.id,
          recipientPhone,
          paymentMethod,
          status: "PROCESSING",
          totalAmount: total,
          items: { create: itemData },
        },
        include: { items: true },
      });

      let balanceAfter = 0;
      if (paymentMethod === "WALLET") {
        const user = await tx.user.update({
          where: { id: req.user!.id },
          data: { walletBalance: { decrement: total } },
        });
        balanceAfter = user.walletBalance;
      }

      await tx.transaction.create({
        data: {
          reference: genReference("TXN"),
          userId: req.user!.id,
          type: "PURCHASE",
          amount: total,
          status: "SUCCESS",
          method: paymentMethod,
          description: `Data bundle purchase (${created.reference})`,
          balanceAfter,
          orderId: created.id,
        },
      });

      // Simulate instant delivery for the demo.
      const completed = await tx.order.update({
        where: { id: created.id },
        data: { status: "COMPLETED" },
        include: { items: true },
      });
      return completed;
    });

    return ok(res, order, 201);
  } catch (err) {
    if (err instanceof Error && err.message === "INSUFFICIENT_FUNDS") {
      return fail(res, 402, "Insufficient wallet balance. Please top up.");
    }
    throw err;
  }
});

ordersRouter.get("/", async (req, res) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.user!.id },
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });
  return ok(res, orders);
});

ordersRouter.get("/:id", async (req, res) => {
  const order = await prisma.order.findFirst({
    where: { id: req.params.id, userId: req.user!.id },
    include: { items: true, transaction: true },
  });
  if (!order) return fail(res, 404, "Order not found");
  return ok(res, order);
});
