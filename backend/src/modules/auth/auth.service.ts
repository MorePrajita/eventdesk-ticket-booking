import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import {
  BadRequestError,
  ConflictError,
  UnauthorizedError,
} from "../../utils/app-error";
import { UserDocument } from "./user.model";

interface AuthRepository {
  findByEmail(email: string): Promise<UserDocument | null>;
  findById(id: string): Promise<UserDocument | null>;
  create(input: {
    name: string;
    email: string;
    passwordHash: string;
    role: "USER" | "ADMIN";
  }): Promise<UserDocument>;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
}

export interface LoginResult {
  token: string;
  user: PublicUser;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

function isConfiguredAdminEmail(normalizedEmail: string): boolean {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(adminEmail && normalizedEmail === adminEmail);
}

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  if (!password || typeof storedHash !== "string") {
    return false;
  }

  const parts = storedHash.split(":");
  if (parts.length !== 2) {
    return false;
  }

  const [salt, originalHex] = parts;
  if (!salt || !originalHex) {
    return false;
  }

  try {
    const originalBuf = Buffer.from(originalHex, "hex");
    const derivedBuf = scryptSync(password, salt, 64);

    if (originalBuf.length === 0 || originalBuf.length !== derivedBuf.length) {
      return false;
    }

    return timingSafeEqual(originalBuf, derivedBuf);
  } catch {
    return false;
  }
}

function base64UrlEncode(input: string): string {
  return Buffer.from(input, "utf8").toString("base64url");
}

function signJwt(payload: Record<string, unknown>): string {
  const secret = process.env.JWT_SECRET ?? "dev-secret";
  const now = Math.floor(Date.now() / 1000);
  const fullPayload = {
    ...payload,
    iat: now,
    exp: now + 60 * 60,
  };

  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = base64UrlEncode(JSON.stringify(fullPayload));
  const unsignedToken = `${header}.${body}`;
  const signature = createHmac("sha256", secret)
    .update(unsignedToken)
    .digest("base64url");

  return `${unsignedToken}.${signature}`;
}

function toPublicUser(user: UserDocument): PublicUser {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

function validateRegistrationInput(input: RegisterInput): {
  name: string;
  normalizedEmail: string;
  password: string;
} {
  if (typeof input?.name !== "string" || input.name.trim().length === 0) {
    throw new BadRequestError("Name is required");
  }

  if (typeof input?.email !== "string") {
    throw new BadRequestError("Email is required");
  }

  const normalizedEmail = input.email.trim().toLowerCase();
  if (!EMAIL_REGEX.test(normalizedEmail)) {
    throw new BadRequestError("Invalid email format");
  }

  if (
    typeof input?.password !== "string" ||
    input.password.length < MIN_PASSWORD_LENGTH
  ) {
    throw new BadRequestError(
      `Password must be at least ${MIN_PASSWORD_LENGTH} characters long`
    );
  }

  return {
    name: input.name.trim(),
    normalizedEmail,
    password: input.password,
  };
}

export class AuthService {
  constructor(private readonly authRepository: AuthRepository) {}

  async register(input: RegisterInput): Promise<PublicUser> {
    const { name, normalizedEmail, password } = validateRegistrationInput(input);

    const existingUser = await this.authRepository.findByEmail(normalizedEmail);
    if (existingUser) {
      throw new ConflictError("Email already in use");
    }

    const assignedRole = isConfiguredAdminEmail(normalizedEmail)
      ? "ADMIN"
      : "USER";

    const user = await this.authRepository.create({
      name,
      email: normalizedEmail,
      passwordHash: hashPassword(password),
      role: assignedRole,
    });

    return toPublicUser(user);
  }

  async login(input: LoginInput): Promise<LoginResult> {
    if (typeof input?.email !== "string" || input.email.trim().length === 0) {
      throw new BadRequestError("Email is required");
    }

    if (typeof input?.password !== "string" || input.password.length === 0) {
      throw new BadRequestError("Password is required");
    }

    const normalizedEmail = input.email.trim().toLowerCase();
    const user = await this.authRepository.findByEmail(normalizedEmail);

    if (!user || !verifyPassword(input.password, user.passwordHash)) {
      throw new UnauthorizedError("Invalid credentials");
    }

    if (isConfiguredAdminEmail(normalizedEmail) && user.role !== "ADMIN") {
      user.role = "ADMIN";
      if (typeof (user as UserDocument & { save?: () => Promise<unknown> }).save === "function") {
        await (user as UserDocument & { save: () => Promise<unknown> }).save();
      }
    }

    const token = signJwt({
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    return {
      token,
      user: toPublicUser(user),
    };
  }

  async getCurrentUser(userId: string): Promise<PublicUser> {
    const user = await this.authRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedError("User not found");
    }

    return toPublicUser(user);
  }
}