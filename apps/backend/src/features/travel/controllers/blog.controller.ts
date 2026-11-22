import type { Request, Response, NextFunction } from "express";
import { blogService } from "../services/blog.service.js";
import { ApiResponse } from "../../../utils/api-response.utils.js";
import type { BlogFilterQueryInput } from "@starter/validations";

export async function listBlogs(req: Request, res: Response, next: NextFunction) {
  try {
    const query = req.query as unknown as BlogFilterQueryInput;
    const includeUnpublished = req.query.includeUnpublished === "true";
    const result = await blogService.listBlogs(query, includeUnpublished);
    return res.status(200).json(ApiResponse.success(result, "Blog articles retrieved successfully"));
  } catch (error) {
    next(error);
  }
}

export async function getBlogBySlug(req: Request, res: Response, next: NextFunction) {
  try {
    const blog = await blogService.getBlogBySlug(req.params.slug as string);
    return res.status(200).json(ApiResponse.success(blog, "Blog article fetched successfully"));
  } catch (error) {
    next(error);
  }
}

export async function getBlogById(req: Request, res: Response, next: NextFunction) {
  try {
    const blog = await blogService.getBlogById(req.params.id as string);
    return res.status(200).json(ApiResponse.success(blog, "Blog article fetched successfully"));
  } catch (error) {
    next(error);
  }
}

export async function createBlog(req: Request, res: Response, next: NextFunction) {
  try {
    const blog = await blogService.createBlog(req.body);
    return res.status(201).json(ApiResponse.created(blog, "Blog article created successfully"));
  } catch (error) {
    next(error);
  }
}

export async function updateBlog(req: Request, res: Response, next: NextFunction) {
  try {
    const blog = await blogService.updateBlog(req.params.id as string, req.body);
    return res.status(200).json(ApiResponse.success(blog, "Blog article updated successfully"));
  } catch (error) {
    next(error);
  }
}

export async function deleteBlog(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await blogService.deleteBlog(req.params.id as string);
    return res.status(200).json(ApiResponse.success(result, "Blog article deleted successfully"));
  } catch (error) {
    next(error);
  }
}

export async function deleteBlogsBatch(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await blogService.deleteBlogsBatch(req.body.ids as string[]);
    return res.status(200).json(ApiResponse.success(result, "Blog articles deleted successfully"));
  } catch (error) {
    next(error);
  }
}
