import { randomBytes, scryptSync } from "crypto";
import { AuthRepository } from "./auth.repository";
import { UserDocument } from "./user.model";

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
}

class ConflictError extends Error {
  statusCode = 409;

  constructor(message: string) {
    super(message);
    this.name = "ConflictError";
  }
}

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function toPublicUser(user: UserDocument): PublicUser {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export class AuthService {
  constructor(private readonly authRepository: AuthRepository) {}

  async register(input: RegisterInput): Promise<PublicUser> {
    const normalizedEmail = input.email.trim().toLowerCase();

    const existingUser = await this.authRepository.findByEmail(normalizedEmail);
    if (existingUser) {
      throw new ConflictError("Email already in use");
    }

    const user = await this.authRepository.create({
      name: input.name,
      email: normalizedEmail,
      passwordHash: hashPassword(input.password),
      role: "USER",
    });

    return toPublicUser(user);
  }
}