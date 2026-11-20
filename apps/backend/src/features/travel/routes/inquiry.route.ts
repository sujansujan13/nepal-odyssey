import { Router } from "express";
import { PERMISSIONS } from "@starter/types";
import { requireAuth } from "../../../middleware/auth.middleware.js";
import { requirePermission } from "../../../middleware/permission.middleware.js";
import { validate } from "../../../middleware/validation.middleware.js";
import {
  createInquirySchema,
  updateInquiryStatusSchema,
} from "@starter/validations";
import {
  createInquiry,
  listInquiries,
  updateInquiryStatus,
} from "../controllers/inquiry.controller.js";

const inquiryRouter = Router();

// Public custom trip inquiry submission
inquiryRouter.post("/", validate(createInquirySchema), createInquiry);

// Admin management routes
inquiryRouter.get(
  "/",
  requireAuth,
  requirePermission(PERMISSIONS.INQUIRIES_MANAGE),
  listInquiries,
);

inquiryRouter.patch(
  "/:id/status",
  requireAuth,
  requirePermission(PERMISSIONS.INQUIRIES_MANAGE),
  validate(updateInquiryStatusSchema),
  updateInquiryStatus,
);

export default inquiryRouter;
