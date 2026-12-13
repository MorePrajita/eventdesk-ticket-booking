// backend/src/modules/admin/admin.routes.ts
import { Router } from "express";
import { requireAuth } from "../../middleware/require-auth";
import { requireRole } from "../../middleware/require-role";
import { AdminController } from "./admin.controller";
import { AdminService } from "./admin.service";

const router = Router();
const adminService = new AdminService();
const adminController = new AdminController(adminService);

router.get("/overview", requireAuth, requireRole("ADMIN"), adminController.overview);
router.get("/bookings", requireAuth, requireRole("ADMIN"), adminController.bookings);

export default router;