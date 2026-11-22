import type { Request, Response, NextFunction } from "express";
import { tourService } from "../services/tour.service.js";
import { ApiResponse } from "../../../utils/api-response.utils.js";
import type { TourFilterQueryInput } from "@starter/validations";

export async function listTours(req: Request, res: Response, next: NextFunction) {
  try {
    const query = req.query as unknown as TourFilterQueryInput;
    const includeUnpublished = req.query.includeUnpublished === "true";
    const result = await tourService.listTours(query, includeUnpublished);
    return res.status(200).json(ApiResponse.success(result, "Tours retrieved successfully"));
  } catch (error) {
    next(error);
  }
}

export async function getTourBySlug(req: Request, res: Response, next: NextFunction) {
  try {
    const tour = await tourService.getTourBySlug(req.params.slug as string);
    return res.status(200).json(ApiResponse.success(tour, "Tour fetched successfully"));
  } catch (error) {
    next(error);
  }
}

export async function getTourById(req: Request, res: Response, next: NextFunction) {
  try {
    const tour = await tourService.getTourById(req.params.id as string);
    return res.status(200).json(ApiResponse.success(tour, "Tour fetched successfully"));
  } catch (error) {
    next(error);
  }
}

export async function createTour(req: Request, res: Response, next: NextFunction) {
  try {
    const tour = await tourService.createTour(req.body);
    return res.status(201).json(ApiResponse.created(tour, "Tour created successfully"));
  } catch (error) {
    next(error);
  }
}

export async function updateTour(req: Request, res: Response, next: NextFunction) {
  try {
    const tour = await tourService.updateTour(req.params.id as string, req.body);
    return res.status(200).json(ApiResponse.success(tour, "Tour updated successfully"));
  } catch (error) {
    next(error);
  }
}

export async function deleteTour(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await tourService.deleteTour(req.params.id as string);
    return res.status(200).json(ApiResponse.success(result, "Tour deleted successfully"));
  } catch (error) {
    next(error);
  }
}

export async function deleteToursBatch(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await tourService.deleteToursBatch(req.body.ids as string[]);
    return res.status(200).json(ApiResponse.success(result, "Tours deleted successfully"));
  } catch (error) {
    next(error);
  }
}
