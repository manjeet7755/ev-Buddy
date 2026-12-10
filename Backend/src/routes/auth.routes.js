import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

const router = Router();

// Public Auth Routes
router.post("/auth/register", authController.register);
router.post("/auth/login", authController.login);
router.post("/auth/logout", authController.logout);
router.post("/auth/forgot-password", authController.forgotPassword);

// Protected Unified Account Routes
router.get("/users/me", requireAuth, authController.getMe);
router.patch("/users/me", requireAuth, authController.updateMe);
router.post("/providers/register", requireAuth, authController.enableProvider);

export default router;