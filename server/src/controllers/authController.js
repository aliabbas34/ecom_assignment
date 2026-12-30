import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AppError } from "../AppError.js";
import { cleanText } from "../cleanText.js";
import { prisma } from "../prismaClient.js";

const PASSWORD_HASH_ROUNDS = 10;
const TOKEN_LIFETIME = "7d";
const UNIQUE_VALUE_ALREADY_EXISTS = "P2002";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createToken(user) {
  return jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: TOKEN_LIFETIME });
}

// Choosing the fields one by one makes sure the password hash is never sent to the browser.
function formatUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    coinBalance: user.coinBalance,
  };
}

function validateRegistration({ name, email, password }) {
  const fieldErrors = {};

  if (name.length < 1 || name.length > 100) {
    fieldErrors.name = "Enter your name, up to 100 characters.";
  }

  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    fieldErrors.email = "Enter a valid email address.";
  }

  // bcrypt only reads the first 72 bytes, so longer passwords would be cut off silently.
  if (password.length < 8 || Buffer.byteLength(password) > 72) {
    fieldErrors.password = "Use a password between 8 and 72 characters.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new AppError(400, "Please correct the highlighted fields.", fieldErrors);
  }
}

async function createCustomer({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, PASSWORD_HASH_ROUNDS);

  try {
    return await prisma.user.create({
      data: { name, email, passwordHash, role: "CUSTOMER" },
    });
  } catch (error) {
    if (error.code === UNIQUE_VALUE_ALREADY_EXISTS) {
      throw new AppError(409, "An account with this email already exists.", {
        email: "This email is already registered.",
      });
    }

    throw error;
  }
}

export async function register(req, res) {
  const body = req.body ?? {};
  const registration = {
    name: cleanText(body.name),
    email: cleanText(body.email).toLowerCase(),
    // Spaces can be a real part of a password, so it is not trimmed.
    password: typeof body.password === "string" ? body.password : "",
  };

  validateRegistration(registration);
  const user = await createCustomer(registration);

  res.status(201).json({ token: createToken(user), user: formatUser(user) });
}

export async function login(req, res) {
  const body = req.body ?? {};
  const email = cleanText(body.email).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";

  const user = await prisma.user.findUnique({ where: { email } });
  const passwordIsCorrect = user && (await bcrypt.compare(password, user.passwordHash));

  // One message for both cases, so nobody can find out which emails are registered.
  if (!passwordIsCorrect) {
    throw new AppError(401, "Incorrect email or password.");
  }

  res.json({ token: createToken(user), user: formatUser(user) });
}

export function getCurrentUser(req, res) {
  res.json({ user: formatUser(req.user) });
}
