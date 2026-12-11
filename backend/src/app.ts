import express, { NextFunction, Request, Response } from "express";
import authRoutes from "./modules/auth/auth.routes";

const app = express();
app.use(express.json());

app.use("/api/auth", authRoutes);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const statusCode =
    typeof err === "object" &&
    err !== null &&
    "statusCode" in err &&
    typeof (err as { statusCode?: unknown }).statusCode === "number"
      ? (err as { statusCode: number }).statusCode
      : 500;

  const message =
    err instanceof Error ? err.message : "Internal Server Error";

  res.status(statusCode).json({ message });
});

export default app;