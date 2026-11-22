import type { Request, Response, NextFunction } from "express";
import { destinationService } from "../services/destination.service.js";
import { ApiResponse } from "../../../utils/api-response.utils.js";

export async function listDestinations(req: Request, res: Response, next: NextFunction) {
  try {
    const isFeatured = req.query.isFeatured !== undefined ? req.query.isFeatured === "true" : undefined;
    const countrySlug = req.query.country as string | undefined;

    const destinations = await destinationService.listDestinations({
      countrySlug,
      isFeatured,
    });
    return res.status(200).json(ApiResponse.success(destinations, "Destinations retrieved successfully"));
  } catch (error) {
    next(error);
  }
}

export async function getDestinationBySlug(req: Request, res: Response, next: NextFunction) {
  try {
    const destination = await destinationService.getDestinationBySlug(req.params.slug as string);
    return res.status(200).json(ApiResponse.success(destination, "Destination fetched successfully"));
  } catch (error) {
    next(error);
  }
}

export async function getDestinationById(req: Request, res: Response, next: NextFunction) {
  try {
    const destination = await destinationService.getDestinationById(req.params.id as string);
    return res.status(200).json(ApiResponse.success(destination, "Destination fetched successfully"));
  } catch (error) {
    next(error);
  }
}

export async function createDestination(req: Request, res: Response, next: NextFunction) {
  try {
    const destination = await destinationService.createDestination(req.body);
    return res.status(201).json(ApiResponse.created(destination, "Destination created successfully"));
  } catch (error) {
    next(error);
  }
}

export async function updateDestination(req: Request, res: Response, next: NextFunction) {
  try {
    const destination = await destinationService.updateDestination(req.params.id as string, req.body);
    return res.status(200).json(ApiResponse.success(destination, "Destination updated successfully"));
  } catch (error) {
    next(error);
  }
}

export async function deleteDestination(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await destinationService.deleteDestination(req.params.id as string);
    return res.status(200).json(ApiResponse.success(result, "Destination deleted successfully"));
  } catch (error) {
    next(error);
  }
}
