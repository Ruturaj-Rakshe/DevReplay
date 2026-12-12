import { Router } from "express";
import { getCurrentUserOrFindMeControllerBasically, logAUserInController, logoutUserController, registerAUserController } from "../controllers/authController.js";
import { requireAuth } from "../middlewares/requireAuth.js";
import {
    loginLimiter,
    registerLimiter
} from "../middlewares/rateLimiter.js";
const router = Router();

router.post("/register", registerLimiter, registerAUserController);
router.post("/login", loginLimiter, logAUserInController);
router.get("/me", requireAuth, getCurrentUserOrFindMeControllerBasically);
router.post("/logout", requireAuth, logoutUserController);

export default router;