import { UserModel } from "./user.model";

export async function ensureAdminFromEnv(): Promise<void> {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail) return;

  await UserModel.findOneAndUpdate(
    { email: adminEmail, role: { $ne: "ADMIN" } },
    { $set: { role: "ADMIN" } }
  ).exec();
}