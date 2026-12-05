import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { env } from "./config/env.js";
import publicRoutes from "./routes/public.js";
import authRoutes from "./routes/auth.js";
import adminRoutes from "./routes/admin.js";
import { errorHandler, notFound } from "./middleware/error.js";

const app = express();

app.disable("x-powered-by");
app.set("trust proxy", 1);

function isOriginAllowed(origin, req) {
  if (!origin) return true;
  if (env.allowedOrigins.includes(origin)) return true;

  const requestHost = req.get("x-forwarded-host") || req.get("host");
  if (!requestHost) return false;

  try {
    return new URL(origin).host === requestHost;
  } catch {
    return false;
  }
}

app.use(helmet());
app.use((req, res, next) =>
  cors({
    origin(origin, callback) {
      if (isOriginAllowed(origin, req)) {
        return callback(null, true);
      }
      return callback(Object.assign(new Error("Not allowed by CORS"), { status: 403 }));
    },
    credentials: true,
  })(req, res, next)
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false, limit: "1mb" }));
app.use(cookieParser());

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    // Uploaded images are cached by the browser and should never be throttled,
    // otherwise a gallery page can exhaust the limit for a shared IP.
    skip: (req) => req.path.startsWith("/images/"),
    message: { error: "Too many requests. Try again later." },
  })
);

app.get("/", (_req, res) => {
  res.json({
    name: "NOBE API",
    status: "ok",
    health: "/api/health",
    public: ["/api/trips/", "/api/listings?type=HOTEL", "/api/send-booking/", "/api/send-message/"],
    admin: "/api/admin/login",
  });
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

app.use("/api", publicRoutes);
app.use("/api/admin", authRoutes);
app.use("/api/admin", adminRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
