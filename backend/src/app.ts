import express from "express";
import mongoose from "mongoose";
import authRoutes from "./modules/auth/auth.routes";

const app = express();
app.use(express.json());

app.use(async (_req, _res, next) => {
  try {
    if (mongoose.connection.readyState === 0) {
      const uri =
        process.env.MONGO_URI ??
        "mongodb://127.0.0.1:27017/event_ticket_booking_test";
      await mongoose.connect(uri);
    }
    next();
  } catch (err) {
    next(err);
  }
});

app.use("/api/auth", authRoutes);

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("Test error:", err);
  res.status(500).json({ message: err instanceof Error ? err.message : "Internal Server Error" });
});

export default app;