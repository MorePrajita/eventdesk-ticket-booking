import { UserModel, UserDocument } from "./user.model";

export interface CreateUserInput {
  name: string;
  email: string;
  passwordHash: string;
  role: "USER" | "ADMIN";
}

export interface AuthRepository {
  create(input: CreateUserInput): Promise<UserDocument>;
  findByEmail(email: string): Promise<UserDocument | null>;
  findById(id: string): Promise<UserDocument | null>;
}

export class MongooseAuthRepository implements AuthRepository {
  async create(input: CreateUserInput): Promise<UserDocument> {
    return UserModel.create(input);
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return UserModel.findOne({ email }).exec();
  }

  async findById(id: string): Promise<UserDocument | null> {
    return UserModel.findById(id).exec();
  }
}