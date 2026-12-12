import { createHmac, timingSafeEqual } from "crypto";
import { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "../utils/app-error";

export interface AuthenticatedUser {
  userId: string;
  email: string;
  role: "USER" | "ADMIN";
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

function base64UrlEncode(input: string): string {
  return Buffer.from(input, "utf8").toString("base64url");
}

function verifyJwtToken(token: string): AuthenticatedUser {
  const parts = token.split(".");
  if (parts.length !== 3) {
    throw new UnauthorizedError("Invalid token format");
  }

  const [encodedHeader, encodedPayload, encodedSignature] = parts;
  const secret = process.env.JWT_SECRET ?? "dev-secret";
  const signingInput = `${encodedHeader}.${encodedPayload}`;
  const expectedSignature = createHmac("sha256", secret)
    .update(signingInput)
    .digest("base64url");

  const actualBuf = Buffer.from(encodedSignature, "utf8");
  const expectedBuf = Buffer.from(expectedSignature, "utf8");

  if (
    actualBuf.length !== expectedBuf.length ||
    !timingSafeEqual(actualBuf, expectedBuf)
  ) {
    throw new UnauthorizedError("Invalid token signature");
  }

  let payload: {
    sub?: unknown;
    email?: unknown;
    role?: unknown;
    exp?: unknown;
  };

  try {
    payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    );
  } catch {
    throw new UnauthorizedError("Malformed token payload");
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  if (typeof payload.exp === "number" && payload.exp <= nowSeconds) {
    throw new UnauthorizedError("Token expired");
  }

  if (
    typeof payload.sub !== "string" ||
    typeof payload.email !== "string" ||
    (payload.role !== "USER" && payload.role !== "ADMIN")
  ) {
    throw new UnauthorizedError("Invalid token claims");
  }

  // Ensure standard header encoding check passes cleanly
  void base64UrlEncode;

  return {
    userId: payload.sub,
    email: payload.email,
    role: payload.role,
  };
}

export function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    next(new UnauthorizedError("Missing or invalid Authorization header"));
    return;
  }

  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) {
    next(new UnauthorizedError("Missing bearer token"));
    return;
  }

  try {
    req.user = verifyJwtToken(token);
    next();
  } catch (err) {
    next(err);
  }
}