import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { ok } from "../lib/http.js";

export const networksRouter = Router();

networksRouter.get("/", async (_req, res) => {
  const networks = await prisma.network.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    include: { _count: { select: { bundles: { where: { isActive: true } } } } },
  });
  return ok(
    res,
    networks.map((n) => ({
      id: n.id,
      name: n.name,
      slug: n.slug,
      code: n.code,
      color: n.color,
      logoText: n.logoText,
      bundleCount: n._count.bundles,
    })),
  );
});
