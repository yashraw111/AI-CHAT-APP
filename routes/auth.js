// In your routes/auth.js file
import { Router } from "express";
import Auth from "../controller/auth/authcontroller.js";
const router = Router();

// Signup Route
router.route("/signup").post((req, res, next) => {
  const c = new Auth();
  return c.signup(req, res, next);
});

// Login Route
router.route("/login").post((req, res, next) => {
  const c = new Auth();
  return c.login(req, res, next);
});

export default router;