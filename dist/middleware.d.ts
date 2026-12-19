import type { NextFunction, Request, Response } from "express";
export interface AuthRequest extends Request {
    userId?: string;
}
export declare const UserMiddleware: (req: AuthRequest, res: Response, next: NextFunction) => void;
//# sourceMappingURL=middleware.d.ts.map