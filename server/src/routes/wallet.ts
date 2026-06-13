import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../lib/auth.js";
import { fail, genReference, ok } from "../lib/http.js";

export const walletRouter = Router();

walletRouter.use(authenticate);

walletRouter.get("/", async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  if (!user) return fail(res, 404, "User not found");
  return ok(res, { balance: user.walletBalance });
});

const topupSchema = z.object({
  amount: z.number().positive().max(10000),
  method: z.enum(["CARD", "MOMO"]).default("MOMO"),
});

// Mock payment gateway top-up. In production this would verify a Paystack
// transaction before crediting the wallet.
walletRouter.post("/topup", async (req, res) => {
  const parsed = topupSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, 400, "Enter a valid amount");
  const { amount, method } = parsed.data;

  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id: req.user!.id },
      data: { walletBalance: { increment: amount } },
    });
    const transaction = await tx.transaction.create({
      data: {
        reference: genReference("TOP"),
        userId: user.id,
        type: "TOPUP",
        amount,
        status: "SUCCESS",
        method,
        description: `Wallet top-up via ${method}`,
        balanceAfter: user.walletBalance,
      },
    });
    return { balance: user.walletBalance, transaction };
  });

  return ok(res, result, 201);
});
