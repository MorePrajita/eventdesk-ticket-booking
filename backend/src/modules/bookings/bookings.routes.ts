import { Router } from "express";
import { requireAuth } from "../../middleware/require-auth";
import { MongooseEventsRepository } from "../events/events.repository";
import { BookingsController } from "./bookings.controller";
import { MongooseBookingsRepository } from "./bookings.repository";
import { BookingsService } from "./bookings.service";

const router = Router();
const bookingsRepository = new MongooseBookingsRepository();
const eventsRepository = new MongooseEventsRepository();
const bookingsService = new BookingsService(bookingsRepository, eventsRepository);
const bookingsController = new BookingsController(bookingsService);

router.get("/me", requireAuth, bookingsController.listMine);
router.post("/", requireAuth, bookingsController.create);
router.patch("/:id/cancel", requireAuth, bookingsController.cancel);

export default router;