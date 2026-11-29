import type { Request, Response } from "express";
import { LoginUserSchema, registerUserSchema } from "../validators/auth.validator.js";
import { getCurrentUserOrAuthMe, loginUser, registerUser } from "../services/authServices.js";
import { Prisma } from "../generated/prisma/client.js";

export async function registerAUserController(req: Request, res: Response): Promise<void> {
    try {
        const result = registerUserSchema.safeParse(req.body);

        if(!result.success){
            res.status(400).json({
                message: "Invalid registration data",
                errors: result.error.issues
            })
            return;
        }

        const newUser = await registerUser(result.data);

        res.status(201).json(newUser);

    } catch (error) {
        if (error instanceof Error && (error.message === "Email is already registered" || error.message === "Username is already taken")) {
            res.status(409).json({
                message: error.message
            });
            return;
        }
        
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            res.status(409).json({message: "Email or username is already registered"});
            return;
        }

        console.error("Failed to register user:", error);

        res.status(500).json({message: "Failed to register user"});
    }
}

export async function logAUserInController(req: Request, res: Response): Promise<void> {
    try {
        const result = LoginUserSchema.safeParse(req.body);

        if(!result.data){
            res.status(400).json({
                message: "Invalid User data",
                errors: result.error.issues
            })
            return;
        }

        const user = await loginUser(result.data);

        await new Promise<void>((resolve, reject) => {
            req.session.regenerate((error) => {
                if(error) {
                    reject(error);
                    return;
                }

                resolve();
            })
        })

        req.session.userId = user.userid;

        // Persist the session before responding.
        await new Promise<void>((resolve, reject) => {
            req.session.save((error) => {
                if (error) {
                    reject(error);
                    return;
                }

                resolve();
            });
        });

        res.status(200).json(user);

    } catch (error) {
        if (error instanceof Error && error.message === "Invalid email or password") {
            res.status(401).json({message: "Invalid email or password"});
            return;
        }

        console.error("Failed to login:", error);

        res.status(500).json({message: "Failed to login"});
    }
}

export async function getCurrentUserOrFindMeControllerBasically(req: Request, res: Response): Promise<void>{
    try {
        const userId = req.session.userId;

        if (userId === undefined) {
            res.status(401).json({
                message: "Authentication required"
            });
            return;
        }

        const user = await getCurrentUserOrAuthMe(userId);

        if (!user) {
            res.status(401).json({
                message: "User no longer exists"
            });
            return;
        }

        res.status(200).json(user);

    } catch (error) {
        console.error("Failed to retrieve current user:", error);

        res.status(500).json({
            message: "Failed to retrieve current user"
        });
    }
}

export async function logoutUserController(req: Request, res: Response): Promise<void>{
    try {
        await new Promise<void>((resolve, reject) => {
            req.session.destroy((error) => {
                if(error){
                    reject(error);
                    return;
                }

                resolve();
            });
        });

        res.clearCookie("connect.sid", {
            path: "/"
        })

        res.status(200).json({
            message: "Logged out successfully"
        });

    } catch (error) {
        console.error("Failed to log out:", error);

        res.status(500).json({
            message: "Failed to log out"
        });
    }
}
