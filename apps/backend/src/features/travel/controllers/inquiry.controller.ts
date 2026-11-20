import type { Request, Response, NextFunction } from "express";
import { inquiryService } from "../services/inquiry.service.js";
import { ApiResponse } from "../../../utils/api-response.utils.js";

export async function createInquiry(req: Request, res: Response, next: NextFunction) {
  try {
    const inquiry = await inquiryService.createInquiry(req.body);
    return res.status(201).json(ApiResponse.created(inquiry, "Inquiry submitted successfully"));
  } catch (error) {
    next(error);
  }
}

export async function listInquiries(req: Request, res: Response, next: NextFunction) {
  try {
    const status = req.query.status as string | undefined;
    const page = req.query.page ? Number(req.query.page) : 1;
    const limit = req.query.limit ? Number(req.query.limit) : 20;

    const result = await inquiryService.listInquiries(status, page, limit);
    return res.status(200).json(ApiResponse.success(result, "Inquiries retrieved successfully"));
  } catch (error) {
    next(error);
  }
}

export async function updateInquiryStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const id = req.params.id as string;
    const inquiry = await inquiryService.updateInquiryStatus(id, req.body);
    return res.status(200).json(ApiResponse.success(inquiry, "Inquiry status updated successfully"));
  } catch (error) {
    next(error);
  }
}
