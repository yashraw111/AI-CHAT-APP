import { authMiddleware } from "../middleware/auth.js";
import { Router } from "express";
import Auth from "./auth.js";
import Chat from "./chat.js";

const router = Router();

// without middleware routes
router.use("/auth", Auth);

// with middleware routes
router.use(authMiddleware);
// router.use("/user", User);
router.use("/chat",Chat)


export default router;
