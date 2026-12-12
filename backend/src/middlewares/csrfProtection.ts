    import type { Request, Response, NextFunction } from "express";

export function csrfProtection(
    req: Request,
    res: Response,
    next: NextFunction
) {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
        return next();
    }

    const allowedOrigin =
        process.env.FRONTEND_URL || "http://localhost:3000";

    if (req.get("origin") !== allowedOrigin) {
        return res.status(403).json({
            message: "Invalid request origin"
        });
    }

    next();
}