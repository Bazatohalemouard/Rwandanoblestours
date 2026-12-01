import { Router } from "express";
import bcrypt from "bcrypt";
import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";
import { prisma } from "../lib/prisma.js";
import { sendPasswordResetEmail } from "../lib/mailer.js";
import { requireAuth, signSession } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createCookieOptions, clearCookieOptions } from "../utils/cookies.js";
import { generateToken, hashToken } from "../utils/tokens.js";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
} from "../validators/schemas.js";

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { error: "Too many login attempts. Try again later." },
});

const forgotLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many reset requests. Try again later." },
});

const resetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many attempts. Try again later." },
});

const FORGOT_MESSAGE =
  "If an account exists for that email, a password reset link has been sent.";

router.post("/login", loginLimiter, validate(loginSchema), async (req, res) => {
  const { email, password } = req.body;

  const admin = await prisma.admin.findUnique({ where: { email } });
  const valid = admin ? await bcrypt.compare(password, admin.passwordHash) : false;

  if (!admin || !valid) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  res.cookie(env.cookieName, signSession(admin.id), createCookieOptions());
  res.json({ admin: { id: admin.id, email: admin.email } });
});

router.post("/logout", (_req, res) => {
  res.clearCookie(env.cookieName, clearCookieOptions());
  res.json({ message: "Logged out" });
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ admin: req.admin });
});

router.post(
  "/forgot-password",
  forgotLimiter,
  validate(forgotPasswordSchema),
  async (req, res) => {
    const admin = await prisma.admin.findUnique({ where: { email: req.body.email } });

    if (admin) {
      const token = generateToken();
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

      await prisma.$transaction([
        prisma.passwordReset.updateMany({
          where: { adminId: admin.id, usedAt: null },
          data: { usedAt: new Date() },
        }),
        prisma.passwordReset.create({
          data: { adminId: admin.id, tokenHash: hashToken(token), expiresAt },
        }),
      ]);

      const resetUrl = `${env.frontendUrl}/admin/reset-password?token=${encodeURIComponent(token)}`;

      try {
        await sendPasswordResetEmail(admin.email, resetUrl);
      } catch (error) {
        console.error("[password-reset-email]", error);
      }
    }

    res.json({ message: FORGOT_MESSAGE });
  }
);

router.post(
  "/reset-password",
  resetLimiter,
  validate(resetPasswordSchema),
  async (req, res) => {
    const { token, password } = req.body;

    const reset = await prisma.passwordReset.findUnique({
      where: { tokenHash: hashToken(token) },
      include: { admin: true },
    });

    if (!reset || reset.usedAt || reset.expiresAt.getTime() < Date.now()) {
      return res.status(400).json({ error: "Invalid or expired reset token" });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const now = new Date();

    await prisma.$transaction([
      prisma.admin.update({
        where: { id: reset.adminId },
        data: { passwordHash },
      }),
      prisma.passwordReset.update({
        where: { id: reset.id },
        data: { usedAt: now },
      }),
      prisma.passwordReset.updateMany({
        where: { adminId: reset.adminId, usedAt: null },
        data: { usedAt: now },
      }),
    ]);

    res.clearCookie(env.cookieName, clearCookieOptions());
    res.json({ message: "Password updated" });
  }
);

router.post(
  "/change-password",
  requireAuth,
  validate(changePasswordSchema),
  async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    const admin = await prisma.admin.findUnique({ where: { id: req.admin.id } });
    const valid = admin ? await bcrypt.compare(currentPassword, admin.passwordHash) : false;

    if (!valid) {
      return res.status(400).json({ error: "Current password is incorrect" });
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await prisma.$transaction([
      prisma.admin.update({ where: { id: admin.id }, data: { passwordHash } }),
      prisma.passwordReset.updateMany({
        where: { adminId: admin.id, usedAt: null },
        data: { usedAt: new Date() },
      }),
    ]);

    res.json({ message: "Password updated" });
  }
);

export default router;
