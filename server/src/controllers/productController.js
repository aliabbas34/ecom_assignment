import { AppError } from "../AppError.js";
import { parseId } from "../parseId.js";
import { prisma } from "../prismaClient.js";

const PRODUCT_NOT_FOUND_MESSAGE = "Product not found.";

export async function getProducts(req, res) {
  const products = await prisma.product.findMany({ orderBy: { id: "asc" } });

  res.json({ products });
}

export async function getProduct(req, res) {
  const productId = parseId(req.params.id, PRODUCT_NOT_FOUND_MESSAGE);
  const product = await prisma.product.findUnique({ where: { id: productId } });

  if (!product) {
    throw new AppError(404, PRODUCT_NOT_FOUND_MESSAGE);
  }

  res.json({ product });
}
