import { Router } from "express";
import { PERMISSIONS } from "@starter/types";
import { requireAuth } from "../../../middleware/auth.middleware.js";
import { requirePermission } from "../../../middleware/permission.middleware.js";
import { validate } from "../../../middleware/validation.middleware.js";
import { createDestinationSchema, updateDestinationSchema } from "@starter/validations";
import {
  listDestinations,
  getDestinationBySlug,
  getDestinationById,
  createDestination,
  updateDestination,
  deleteDestination,
} from "../controllers/destination.controller.js";

const destinationRouter = Router();

// Public routes
destinationRouter.get("/", listDestinations);
destinationRouter.get("/id/:id", getDestinationById);
destinationRouter.get("/:slug", getDestinationBySlug);

// Admin / Content Management routes
destinationRouter.post(
  "/",
  requireAuth,
  requirePermission(PERMISSIONS.TRAVEL_CONTENT_MANAGE),
  validate(createDestinationSchema),
  createDestination,
);

destinationRouter.patch(
  "/:id",
  requireAuth,
  requirePermission(PERMISSIONS.TRAVEL_CONTENT_MANAGE),
  validate(updateDestinationSchema),
  updateDestination,
);

destinationRouter.delete(
  "/:id",
  requireAuth,
  requirePermission(PERMISSIONS.TRAVEL_CONTENT_MANAGE),
  deleteDestination,
);

export default destinationRouter;
