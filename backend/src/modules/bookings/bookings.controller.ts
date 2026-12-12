import { NextFunction, Request, RequestHandler, Response } from "express";
import { BookingsService } from "./bookings.service";

const asyncHandler =
  (fn: (req: Request, res: Response) => Promise<void>): RequestHandler =>
  (req: Request, res: Response, next: NextFunction) => {
    void fn(req, res).catch(next);
  };

export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  create: RequestHandler = asyncHandler(async (req, res) => {
    const booking = await this.bookingsService.createBooking(
      req.body,
      req.user!.userId
    );
    res.status(201).json(booking);
  });

  listMine: RequestHandler = asyncHandler(async (req, res) => {
    const bookings = await this.bookingsService.getUserBookings(
      req.user!.userId
    );
    res.status(200).json(bookings);
  });

  cancel: RequestHandler = asyncHandler(async (req, res) => {
    const bookingId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;
    const booking = await this.bookingsService.cancelBooking(
      bookingId,
      req.user!.userId
    );
    res.status(200).json(booking);
  });
}