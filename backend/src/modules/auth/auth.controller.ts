import { NextFunction, Request, RequestHandler, Response } from "express";
import { AuthService } from "./auth.service";

const asyncHandler =
  (fn: (req: Request, res: Response) => Promise<void>): RequestHandler =>
  (req: Request, res: Response, next: NextFunction) => {
    void fn(req, res).catch(next);
  };
  
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register: RequestHandler = asyncHandler(async (req, res) => {
    const user = await this.authService.register(req.body);
    res.status(201).json(user);
  });

  login: RequestHandler = asyncHandler(async (req, res) => {
    const result = await this.authService.login(req.body);
    res.status(200).json(result);
  });

  me: RequestHandler = asyncHandler(async (req, res) => {
    if (!req.user) {
      res.status(401).json({ message: "Authentication required" });
      return;
    }

    const user = await this.authService.getCurrentUser(req.user.userId);
    res.status(200).json(user);
  });
  
}