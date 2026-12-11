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
    const user = await this.authRepository.create({
      name: input.name,
      email: input.email,
      passwordHash: hashPassword(input.password),
      role: "USER",
    });

    return toPublicUser(user);
  }
}