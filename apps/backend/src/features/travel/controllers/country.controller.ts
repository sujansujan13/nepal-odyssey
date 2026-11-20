import type { Request, Response, NextFunction } from "express";
import { countryService } from "../services/country.service.js";
import { ApiResponse } from "../../../utils/api-response.utils.js";

export async function listCountries(req: Request, res: Response, next: NextFunction) {
  try {
    const onlyActive = req.query.all !== "true";
    const countries = await countryService.listCountries(onlyActive);
    return res.status(200).json(ApiResponse.success(countries, "Countries retrieved successfully"));
  } catch (error) {
    next(error);
  }
}

export async function getCountryBySlug(req: Request, res: Response, next: NextFunction) {
  try {
    const country = await countryService.getCountryBySlug(req.params.slug as string);
    return res.status(200).json(ApiResponse.success(country, "Country fetched successfully"));
  } catch (error) {
    next(error);
  }
}

export async function createCountry(req: Request, res: Response, next: NextFunction) {
  try {
    const country = await countryService.createCountry(req.body);
    return res.status(201).json(ApiResponse.created(country, "Country created successfully"));
  } catch (error) {
    next(error);
  }
}

export async function updateCountry(req: Request, res: Response, next: NextFunction) {
  try {
    const country = await countryService.updateCountry(req.params.id as string, req.body);
    return res.status(200).json(ApiResponse.success(country, "Country updated successfully"));
  } catch (error) {
    next(error);
  }
}

export async function deleteCountry(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await countryService.deleteCountry(req.params.id as string);
    return res.status(200).json(ApiResponse.success(result, "Country deleted successfully"));
  } catch (error) {
    next(error);
  }
}
