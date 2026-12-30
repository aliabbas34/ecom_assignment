import jwt from "jsonwebtoken";
import { AppError } from "../AppError.js";
import { prisma } from "../prismaClient.js";

const LOGIN_REQUIRED_MESSAGE = "Please log in to continue.";

function readUserIdFromToken(token) {
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    return payload.userId;
  } catch {
    throw new AppError(401, LOGIN_REQUIRED_MESSAGE);
  }
}

export async function requireLogin(req, res, next) {
  const authorizationHeader = req.headers.authorization ?? "";

  if (!authorizationHeader.startsWith("Bearer ")) {
    throw new AppError(401, LOGIN_REQUIRED_MESSAGE);
  }

  const token = authorizationHeader.replace("Bearer ", "");
  const userId = readUserIdFromToken(token);

  // Loading the user each time means a deleted account stops working immediately.
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) {
    throw new AppError(401, LOGIN_REQUIRED_MESSAGE);
  }

  req.user = user;
  next();
}

// Use this after requireLogin, because it needs req.user.
export function requireAdmin(req, res, next) {
  if (req.user.role !== "ADMIN") {
    throw new AppError(403, "Only admins can do this.");
  }

  next();
}

// Use this after requireLogin, because it needs req.user.
export function requireCustomer(req, res, next) {
  if (req.user.role !== "CUSTOMER") {
    throw new AppError(403, "Only customers can do this.");
  }

  next();
}
