import { Router } from "express";
import { PERMISSIONS } from "@starter/types";
import { requireAuth } from "../../../middleware/auth.middleware.js";
import { requirePermission } from "../../../middleware/permission.middleware.js";
import { validate } from "../../../middleware/validation.middleware.js";
import {
  createTourSchema,
  updateTourSchema,
  tourFilterQuerySchema,
  batchDeleteToursSchema,
} from "@starter/validations";
import {
  listTours,
  getTourBySlug,
  getTourById,
  createTour,
  updateTour,
  deleteTour,
  deleteToursBatch,
} from "../controllers/tour.controller.js";

const tourRouter = Router();

// Public routes
tourRouter.get("/", validate(tourFilterQuerySchema, "query"), listTours);
tourRouter.get("/:slug", getTourBySlug);
tourRouter.get("/id/:id", getTourById);

// Admin / Content Management routes
tourRouter.post(
  "/",
  requireAuth,
  requirePermission(PERMISSIONS.TRAVEL_CONTENT_MANAGE),
  validate(createTourSchema),
  createTour,
);

tourRouter.delete(
  "/batch",
  requireAuth,
  requirePermission(PERMISSIONS.TRAVEL_CONTENT_MANAGE),
  validate(batchDeleteToursSchema),
  deleteToursBatch,
);

tourRouter.patch(
  "/:id",
  requireAuth,
  requirePermission(PERMISSIONS.TRAVEL_CONTENT_MANAGE),
  validate(updateTourSchema),
  updateTour,
);

tourRouter.delete(
  "/:id",
  requireAuth,
  requirePermission(PERMISSIONS.TRAVEL_CONTENT_MANAGE),
  deleteTour,
);

export default tourRouter;
