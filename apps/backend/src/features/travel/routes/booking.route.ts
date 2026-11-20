import { Router } from "express";
import { PERMISSIONS } from "@starter/types";
import { requireAuth, optionalAuth } from "../../../middleware/auth.middleware.js";
import { requirePermission } from "../../../middleware/permission.middleware.js";
import { validate } from "../../../middleware/validation.middleware.js";
import {
  createBookingSchema,
  updateBookingStatusSchema,
} from "@starter/validations";
import {
  createBooking,
  getBookingByReference,
  listUserBookings,
  listAllBookings,
  updateBookingStatus,
} from "../controllers/booking.controller.js";

const bookingRouter = Router();

// Create booking (Authenticated or Guest with optionalAuth)
bookingRouter.post("/", optionalAuth, validate(createBookingSchema), createBooking);

// User's own bookings
bookingRouter.get("/my-bookings", requireAuth, listUserBookings);

// Booking lookup by reference (Accessible by owner or admin)
bookingRouter.get("/ref/:reference", optionalAuth, getBookingByReference);

// Admin routes
bookingRouter.get(
  "/",
  requireAuth,
  requirePermission(PERMISSIONS.BOOKINGS_READ_ANY),
  listAllBookings,
);

bookingRouter.patch(
  "/:id/status",
  requireAuth,
  requirePermission(PERMISSIONS.BOOKINGS_MANAGE_ANY),
  validate(updateBookingStatusSchema),
  updateBookingStatus,
);

export default bookingRouter;
