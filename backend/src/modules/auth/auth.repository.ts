import { UserModel, UserDocument } from "./user.model";

export interface CreateUserInput {
  name: string;
  email: string;
  passwordHash: string;
  role: "USER" | "ADMIN";
}

export interface AuthRepository {
  create(input: CreateUserInput): Promise<UserDocument>;
}

export class MongooseAuthRepository implements AuthRepository {
  async create(input: CreateUserInput): Promise<UserDocument> {
    return UserModel.create(input);
  }
}