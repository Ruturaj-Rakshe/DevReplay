import { Router } from "express";
import { getCurrentUserOrFindMeControllerBasically, logAUserInController, logoutUserController, registerAUserController } from "../controllers/authController.js";
import { requireAuth } from "../middlewares/requireAuth.js";

const router = Router();

router.post("/register", registerAUserController);
router.post("/login", logAUserInController);
router.get("/me", requireAuth, getCurrentUserOrFindMeControllerBasically);
router.post("/logout", requireAuth, logoutUserController);

export default router;