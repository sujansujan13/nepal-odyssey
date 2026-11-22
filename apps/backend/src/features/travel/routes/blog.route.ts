import { Router } from "express";
import { PERMISSIONS } from "@starter/types";
import { requireAuth } from "../../../middleware/auth.middleware.js";
import { requirePermission } from "../../../middleware/permission.middleware.js";
import { validate } from "../../../middleware/validation.middleware.js";
import {
  createBlogSchema,
  updateBlogSchema,
  blogFilterQuerySchema,
  batchDeleteBlogsSchema,
} from "@starter/validations";
import {
  listBlogs,
  getBlogBySlug,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog,
  deleteBlogsBatch,
} from "../controllers/blog.controller.js";

const blogRouter = Router();

// Public routes
blogRouter.get("/", validate(blogFilterQuerySchema, "query"), listBlogs);
blogRouter.get("/id/:id", getBlogById);
blogRouter.get("/:slug", getBlogBySlug);

// Admin / Content Management routes
blogRouter.post(
  "/",
  requireAuth,
  requirePermission(PERMISSIONS.TRAVEL_CONTENT_MANAGE),
  validate(createBlogSchema),
  createBlog,
);

blogRouter.delete(
  "/batch",
  requireAuth,
  requirePermission(PERMISSIONS.TRAVEL_CONTENT_MANAGE),
  validate(batchDeleteBlogsSchema),
  deleteBlogsBatch,
);

blogRouter.patch(
  "/:id",
  requireAuth,
  requirePermission(PERMISSIONS.TRAVEL_CONTENT_MANAGE),
  validate(updateBlogSchema),
  updateBlog,
);

blogRouter.delete(
  "/:id",
  requireAuth,
  requirePermission(PERMISSIONS.TRAVEL_CONTENT_MANAGE),
  deleteBlog,
);

export default blogRouter;
