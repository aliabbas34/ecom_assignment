import bcrypt from "bcryptjs";
import { prisma } from "../src/prismaClient.js";

// These logins are only for local development. They are listed in the README.
const users = [
  { name: "Store Admin", email: "admin@example.com", password: "admin1234", role: "ADMIN", coinBalance: 0 },
  { name: "Asha Customer", email: "asha@example.com", password: "customer1234", role: "CUSTOMER", coinBalance: 1000 },
  { name: "Ravi Customer", email: "ravi@example.com", password: "customer1234", role: "CUSTOMER", coinBalance: 1000 },
];

const products = [
  {
    name: "Ruled Notebook",
    description: "A 200-page ruled notebook with a hard cover and a ribbon bookmark.",
    price: 50,
    stock: 40,
    imageUrl: "/images/notebook.svg",
  },
  {
    name: "Gel Pen Set",
    description: "Five smooth gel pens in blue, black, red, green and purple.",
    price: 80,
    stock: 30,
    imageUrl: "/images/pens.svg",
  },
  {
    name: "Ceramic Mug",
    description: "A 350 ml mug for tea or coffee. Safe for the microwave and dishwasher.",
    price: 120,
    stock: 25,
    imageUrl: "/images/mug.svg",
  },
  {
    name: "Desk Organizer",
    description: "Keeps pens, clips and sticky notes tidy in four wooden sections.",
    price: 180,
    stock: 15,
    imageUrl: "/images/organizer.svg",
  },
  {
    name: "Steel Water Bottle",
    description: "A 750 ml insulated bottle that keeps drinks cold for 12 hours.",
    price: 220,
    stock: 20,
    imageUrl: "/images/bottle.svg",
  },
  {
    name: "Desk Clock",
    description: "A quiet analogue clock with a clear face and a built-in stand.",
    price: 280,
    stock: 10,
    imageUrl: "/images/clock.svg",
  },
  {
    name: "LED Desk Lamp",
    description: "An adjustable lamp with three brightness levels.",
    price: 350,
    stock: 2,
    imageUrl: "/images/lamp.svg",
  },
  {
    name: "Laptop Backpack",
    description: "A water-resistant backpack with a padded pocket for a 15-inch laptop.",
    price: 600,
    stock: 8,
    imageUrl: "/images/backpack.svg",
  },
];

async function deleteAllData() {
  // Order matters: rows that point to other rows must be deleted first.
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();
}

async function createUsers() {
  for (const user of users) {
    const passwordHash = await bcrypt.hash(user.password, 10);

    await prisma.user.create({
      data: {
        name: user.name,
        email: user.email,
        passwordHash,
        role: user.role,
        coinBalance: user.coinBalance,
      },
    });
  }
}

async function seed() {
  await deleteAllData();
  await createUsers();
  await prisma.product.createMany({ data: products });
  console.log(`Seeded ${users.length} users and ${products.length} products.`);
}

try {
  await seed();
} catch (error) {
  console.error("Seeding failed:", error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
