import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { prisma } from "../lib/prisma.js";

export function signSession(adminId) {
  return jwt.sign({ sub: adminId }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.[env.cookieName];
    if (!token) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const payload = jwt.verify(token, env.jwtSecret);
    const admin = await prisma.admin.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, createdAt: true },
    });

    if (!admin) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    req.admin = admin;
    next();
  } catch {
    return res.status(401).json({ error: "Not authenticated" });
  }
}
