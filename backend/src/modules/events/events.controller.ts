import { NextFunction, Request, RequestHandler, Response } from "express";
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
}