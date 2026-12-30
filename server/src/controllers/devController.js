import { prisma } from "../prismaClient.js";

const COINS_TO_ADD = 100;

// For developers testing the app. The README explains how to call it.
export async function addCoins(req, res) {
  const updatedUser = await prisma.user.update({
    where: { id: req.user.id },
    data: { coinBalance: { increment: COINS_TO_ADD } },
  });

  res.json({ coinBalance: updatedUser.coinBalance });
}
