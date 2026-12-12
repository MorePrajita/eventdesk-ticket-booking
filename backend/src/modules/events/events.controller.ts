import { NextFunction, Request, RequestHandler, Response } from "express";
import { BadRequestError } from "../../utils/app-error";
import { EventsService } from "./events.service";

const asyncHandler =
  (fn: (req: Request, res: Response) => Promise<void>): RequestHandler =>
  (req: Request, res: Response, next: NextFunction) => {
    void fn(req, res).catch(next);
  };

export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  create: RequestHandler = asyncHandler(async (req, res) => {
    const event = await this.eventsService.createEvent(
      req.body,
      req.user!.userId
    );
    res.status(201).json(event);
  });

  list: RequestHandler = asyncHandler(async (_req, res) => {
    const events = await this.eventsService.listEvents();
    res.status(200).json(events);
  });

  getById: RequestHandler = asyncHandler(async (req, res) => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    if (typeof id !== "string" || id.trim().length === 0) {
      throw new BadRequestError("Event ID is required");
    }

    const event = await this.eventsService.getEventById(id);
    res.status(200).json(event);
  });
}