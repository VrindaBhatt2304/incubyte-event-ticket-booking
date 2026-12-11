import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { myBookings, cancel } from "../controllers/bookingController.js";
const router = Router();
router.use(requireAuth);
router.get("/me", myBookings);
router.post("/:id/cancel", cancel);
export default router;
