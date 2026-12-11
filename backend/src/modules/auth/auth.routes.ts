import { Router } from "express";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { MongooseAuthRepository } from "./auth.repository";

const router = Router();
const authRepository = new MongooseAuthRepository();
const authService = new AuthService(authRepository);
const authController = new AuthController(authService);

router.post("/register", authController.register);

export default router;