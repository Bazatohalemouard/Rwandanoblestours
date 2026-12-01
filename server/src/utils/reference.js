import { prisma } from "../lib/prisma.js";

export async function nextBookingReference() {
  const year = new Date().getFullYear();
  const prefix = `RNT-${year}-`;

  const last = await prisma.booking.findFirst({
    where: { reference: { startsWith: prefix } },
    orderBy: { reference: "desc" },
    select: { reference: true },
  });

  const lastNumber = last ? Number.parseInt(last.reference.slice(prefix.length), 10) : 0;
  const next = Number.isFinite(lastNumber) ? lastNumber + 1 : 1;

  return `${prefix}${String(next).padStart(4, "0")}`;
}
