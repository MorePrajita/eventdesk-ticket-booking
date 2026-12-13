// backend/src/modules/admin/admin.controller.ts
import { NextFunction, Request, RequestHandler, Response } from "express";
import { AdminService } from "./admin.service";

const asyncHandler =
  (fn: (req: Request, res: Response) => Promise<void>): RequestHandler =>
  (req: Request, res: Response, next: NextFunction) => {
    void fn(req, res).catch(next);
  };

export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  overview: RequestHandler = asyncHandler(async (_req, res) => {
    const data = await this.adminService.getOverview();
    res.status(200).json(data);
  });

  bookings: RequestHandler = asyncHandler(async (_req, res) => {
    const data = await this.adminService.getAllBookings();
    res.status(200).json(data);
  });
}