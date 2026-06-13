import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../lib/auth.js";
import { ok } from "../lib/http.js";

export const transactionsRouter = Router();

transactionsRouter.use(authenticate);

transactionsRouter.get("/", async (req, res) => {
  const { type } = req.query;
  const transactions = await prisma.transaction.findMany({
    where: {
      userId: req.user!.id,
      ...(typeof type === "string" && type ? { type: type.toUpperCase() } : {}),
    },
    orderBy: { createdAt: "desc" },
  });
  return ok(res, transactions);
});
