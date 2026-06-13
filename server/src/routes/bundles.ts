import { Router } from "express";
import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { fail, ok } from "../lib/http.js";

export const bundlesRouter = Router();

bundlesRouter.get("/", async (req, res) => {
  const { network, category, search, popular, sort } = req.query;
  const where: Prisma.BundleWhereInput = { isActive: true };

  if (typeof network === "string" && network) {
    where.network = { slug: network };
  }
  if (typeof category === "string" && category) {
    where.category = category.toUpperCase();
  }
  if (typeof search === "string" && search) {
    where.OR = [
      { name: { contains: search } },
      { description: { contains: search } },
    ];
  }
  if (popular === "true") {
    where.isPopular = true;
  }

  let orderBy: Prisma.BundleOrderByWithRelationInput = { price: "asc" };
  if (sort === "price_desc") orderBy = { price: "desc" };
  if (sort === "data_desc") orderBy = { dataAmountMb: "desc" };
  if (sort === "newest") orderBy = { createdAt: "desc" };

  const bundles = await prisma.bundle.findMany({
    where,
    orderBy,
    include: { network: true },
  });

  return ok(
    res,
    bundles.map((b) => ({
      id: b.id,
      name: b.name,
      category: b.category,
      dataAmountMb: b.dataAmountMb,
      validityDays: b.validityDays,
      price: b.price,
      description: b.description,
      isPopular: b.isPopular,
      network: {
        id: b.network.id,
        name: b.network.name,
        slug: b.network.slug,
        color: b.network.color,
        logoText: b.network.logoText,
      },
    })),
  );
});

bundlesRouter.get("/:id", async (req, res) => {
  const bundle = await prisma.bundle.findUnique({
    where: { id: req.params.id },
    include: { network: true },
  });
  if (!bundle || !bundle.isActive) return fail(res, 404, "Bundle not found");
  return ok(res, bundle);
});
