import { Router } from "express";
import { requireAuth } from "../../middleware/require-auth";
import { requireRole } from "../../middleware/require-role";
import { EventsController } from "./events.controller";
import { MongooseEventsRepository } from "./events.repository";
import { EventsService } from "./events.service";

const router = Router();
const eventsRepository = new MongooseEventsRepository();
const eventsService = new EventsService(eventsRepository);
const eventsController = new EventsController(eventsService);

router.get("/", eventsController.list);
router.get("/:id", eventsController.getById);
router.post("/", requireAuth, requireRole("ADMIN"), eventsController.create);

export default router;