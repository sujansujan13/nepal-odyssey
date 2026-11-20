import type { Request, Response, NextFunction } from "express";
import { bookingService } from "../services/booking.service.js";
import { ApiResponse } from "../../../utils/api-response.utils.js";
import { ROLES, type Role } from "@starter/types";

export async function createBooking(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    const booking = await bookingService.createBooking(req.body, userId);
    return res.status(201).json(ApiResponse.created(booking, "Booking created successfully"));
  } catch (error) {
    next(error);
  }
}

export async function getBookingByReference(req: Request, res: Response, next: NextFunction) {
  try {
    const reference = req.params.reference as string;
    const userId = req.user?.id;
    const isAdmin = req.user?.role === ROLES.ADMIN || req.user?.role === ROLES.SUPERADMIN;

    const booking = await bookingService.getBookingByReference(reference, userId, isAdmin);
    return res.status(200).json(ApiResponse.success(booking, "Booking details fetched successfully"));
  } catch (error) {
    next(error);
  }
}

export async function listUserBookings(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const bookings = await bookingService.listUserBookings(userId);
    return res.status(200).json(ApiResponse.success(bookings, "User bookings retrieved successfully"));
  } catch (error) {
    next(error);
  }
}

export async function listAllBookings(req: Request, res: Response, next: NextFunction) {
  try {
    const status = req.query.status as string | undefined;
    const page = req.query.page ? Number(req.query.page) : 1;
    const limit = req.query.limit ? Number(req.query.limit) : 20;

    const result = await bookingService.listAllBookings(status, page, limit);
    return res.status(200).json(ApiResponse.success(result, "Bookings retrieved successfully"));
  } catch (error) {
    next(error);
  }
}

export async function updateBookingStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const id = req.params.id as string;
    const booking = await bookingService.updateBookingStatus(id, req.body);
    return res.status(200).json(ApiResponse.success(booking, "Booking status updated successfully"));
  } catch (error) {
    next(error);
  }
}
