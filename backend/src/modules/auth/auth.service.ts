import { randomBytes, scryptSync } from "crypto";
import { BadRequestError, ConflictError } from "../../utils/app-error";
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

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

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

    const existingUser = await this.authRepository.findByEmail(normalizedEmail);
    if (existingUser) {
      throw new ConflictError("Email already in use");
    }

    const user = await this.authRepository.create({
      name: input.name.trim(),
      email: normalizedEmail,
      passwordHash: hashPassword(input.password),
      role: "USER",
    });

    return toPublicUser(user);
  }
}