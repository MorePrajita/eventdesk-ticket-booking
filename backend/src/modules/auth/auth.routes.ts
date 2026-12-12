import { Router } from "express";
import { requireAuth } from "../../middleware/require-auth";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { MongooseAuthRepository } from "./auth.repository";

const router = Router();
const authRepository = new MongooseAuthRepository();
const authService = new AuthService(authRepository);
const authController = new AuthController(authService);

router.post("/register", authController.register);
router.post("/login", authController.login);
router.get("/me", requireAuth, authController.me);

export default router;