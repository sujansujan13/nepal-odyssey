import { Router } from "express";
import { PERMISSIONS } from "@starter/types";
import { requireAuth } from "../../../middleware/auth.middleware.js";
import { requirePermission } from "../../../middleware/permission.middleware.js";
import { validate } from "../../../middleware/validation.middleware.js";
import { createCountrySchema, updateCountrySchema } from "@starter/validations";
import {
  listCountries,
  getCountryBySlug,
  createCountry,
  updateCountry,
  deleteCountry,
} from "../controllers/country.controller.js";

const countryRouter = Router();

// Public routes
countryRouter.get("/", listCountries);
countryRouter.get("/:slug", getCountryBySlug);

// Admin / Content Management routes
countryRouter.post(
  "/",
  requireAuth,
  requirePermission(PERMISSIONS.TRAVEL_CONTENT_MANAGE),
  validate(createCountrySchema),
  createCountry,
);

countryRouter.patch(
  "/:id",
  requireAuth,
  requirePermission(PERMISSIONS.TRAVEL_CONTENT_MANAGE),
  validate(updateCountrySchema),
  updateCountry,
);

countryRouter.delete(
  "/:id",
  requireAuth,
  requirePermission(PERMISSIONS.TRAVEL_CONTENT_MANAGE),
  deleteCountry,
);

export default countryRouter;
