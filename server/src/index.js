import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { connectDB } from "./config/db.js";
import { seedRoles } from "./data/seedRoles.js";
import authRoutes from "./routes/auth.js";
import profileRoutes from "./routes/profile.js";
import analysisRoutes from "./routes/analysis.js";
import opportunityRoutes from "./routes/opportunities.js";
import adminRoutes from "./routes/admin.js";

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 }));
app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "SKILLMAP API" }));
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/analysis", analysisRoutes);
app.use("/api/opportunities", opportunityRoutes);
app.use("/api/admin", adminRoutes);
app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.name === "MulterError" ? 400 : 500;
  res.status(status).json({ message: err.message || "Server error." });
});

const port = process.env.PORT || 5000;
connectDB().then(seedRoles).then(() => {
  app.listen(port, () => console.log(`SKILLMAP API running at http://localhost:${port}`));
}).catch(err => {
  console.error("Startup failed:", err.message);
  process.exit(1);
});
