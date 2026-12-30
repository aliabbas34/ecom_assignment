import { AppError } from "../AppError.js";
import { cleanText } from "../cleanText.js";
import { LARGEST_DATABASE_ID, parseId } from "../parseId.js";
import { prisma } from "../prismaClient.js";

const ORDER_NOT_FOUND_MESSAGE = "Order not found.";
const MAX_QUANTITY_PER_PRODUCT = 1000;

function cleanAddress(address) {
  return {
    fullName: cleanText(address?.fullName),
    phone: cleanText(address?.phone),
    addressLine: cleanText(address?.addressLine),
    city: cleanText(address?.city),
    state: cleanText(address?.state),
    pinCode: cleanText(address?.pinCode),
  };
}

function validateAddress(address) {
  const fieldErrors = {};

  if (address.fullName.length < 1 || address.fullName.length > 100) {
    fieldErrors.fullName = "Enter the full name, up to 100 characters.";
  }

  if (!/^\d{10}$/.test(address.phone)) {
    fieldErrors.phone = "Enter a 10-digit phone number.";
  }

  if (address.addressLine.length < 1 || address.addressLine.length > 200) {
    fieldErrors.addressLine = "Enter the address, up to 200 characters.";
  }

  if (address.city.length < 1 || address.city.length > 100) {
    fieldErrors.city = "Enter the city, up to 100 characters.";
  }

  if (address.state.length < 1 || address.state.length > 100) {
    fieldErrors.state = "Enter the state, up to 100 characters.";
  }

  if (!/^\d{6}$/.test(address.pinCode)) {
    fieldErrors.pinCode = "Enter a 6-digit PIN code.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new AppError(400, "Please correct the highlighted fields.", fieldErrors);
  }
}

function isValidItem(item) {
  const hasValidProductId =
    Number.isInteger(item?.productId) &&
    item.productId > 0 &&
    item.productId <= LARGEST_DATABASE_ID;
  const hasValidQuantity =
    Number.isInteger(item?.quantity) &&
    item.quantity > 0 &&
    item.quantity <= MAX_QUANTITY_PER_PRODUCT;

  return hasValidProductId && hasValidQuantity;
}

function validateItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError(400, "Your cart is empty.");
  }

  if (!items.every(isValidItem)) {
    throw new AppError(400, "Your cart contains an invalid product or quantity.");
  }

  const uniqueProductIds = new Set(items.map((item) => item.productId));

  if (uniqueProductIds.size !== items.length) {
    throw new AppError(400, "Each product can appear in the cart only once.");
  }
}

// The stock check and the reduction happen in one database update. If two customers
// want the last item at the same moment, the second update finds no matching row.
async function reserveStock(transaction, item) {
  const result = await transaction.product.updateMany({
    where: { id: item.productId, stock: { gte: item.quantity } },
    data: { stock: { decrement: item.quantity } },
  });

  const product = await transaction.product.findUnique({ where: { id: item.productId } });

  if (!product) {
    throw new AppError(409, "A product in your cart is no longer available. Please remove it.");
  }

  if (product.stock === 0 && result.count === 0) {
    throw new AppError(409, `${product.name} is out of stock. Please remove it from your cart.`);
  }

  if (result.count === 0) {
    throw new AppError(409, `Not enough stock for ${product.name}. Only ${product.stock} left.`);
  }

  return product;
}

// Like stock, the balance is checked and reduced in one update so it can never go below zero.
async function deductCoins(transaction, userId, totalCoins) {
  const result = await transaction.user.updateMany({
    where: { id: userId, coinBalance: { gte: totalCoins } },
    data: { coinBalance: { decrement: totalCoins } },
  });

  if (result.count === 0) {
    throw new AppError(409, `You do not have enough coins. This order costs ${totalCoins} coins.`);
  }
}

// Every step uses the same transaction. An error in any step undoes all of them.
async function placeOrder(transaction, userId, items, address) {
  // Always updating products in the same order stops two orders from
  // each waiting for a product that the other has locked.
  const sortedItems = [...items].sort((first, second) => first.productId - second.productId);
  const orderItems = [];
  let totalCoins = 0;

  for (const item of sortedItems) {
    const product = await reserveStock(transaction, item);

    totalCoins += product.price * item.quantity;
    orderItems.push({
      productId: product.id,
      quantity: item.quantity,
      priceAtPurchase: product.price,
    });
  }

  await deductCoins(transaction, userId, totalCoins);

  return transaction.order.create({
    data: {
      userId,
      totalCoins,
      ...address,
      items: { create: orderItems },
    },
  });
}

export async function createOrder(req, res) {
  const items = req.body?.items;
  const address = cleanAddress(req.body?.shippingAddress);

  validateItems(items);
  validateAddress(address);

  const order = await prisma.$transaction((transaction) =>
    placeOrder(transaction, req.user.id, items, address),
  );

  res.status(201).json({ order });
}

export async function getOrder(req, res) {
  const orderId = parseId(req.params.id, ORDER_NOT_FOUND_MESSAGE);

  // Searching by user as well means another customer's order looks like a missing one.
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId: req.user.id },
    include: {
      items: {
        include: { product: { select: { name: true, imageUrl: true } } },
      },
    },
  });

  if (!order) {
    throw new AppError(404, ORDER_NOT_FOUND_MESSAGE);
  }

  res.json({ order });
}
