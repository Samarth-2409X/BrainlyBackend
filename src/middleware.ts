import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { JWT_PASSWORD } from "./config.js";

export interface AuthRequest extends Request {
    userId?: string;
}

export const UserMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
    const header = req.headers["authorization"];

    if (!header || typeof header !== "string") {
        res.status(401).json({
            msg: "Authorization token is required"
        });
        return;
    }

    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : header.trim();

    if (!token) {
        res.status(401).json({
            msg: "Authorization token is required"
        });
        return;
    }

    try {
        const decoded = jwt.verify(token, JWT_PASSWORD);

        if (typeof decoded === "object" && decoded !== null && "id" in decoded && typeof decoded.id === "string") {
            req.userId = decoded.id;
            next();
            return;
        }

        res.status(403).json({
            msg: "You are not logged in"
        });
    } catch {
        res.status(403).json({
            msg: "Invalid or expired token"
        });
    }
};