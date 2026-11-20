import { api } from "./client";
import type {
  ICountry,
  IDestination,
  ITour,
  IBlog,
  IBooking,
  IInquiry,
  CreateBookingDTO,
  CreateInquiryDTO,
  ITourFilterQuery,
} from "@starter/types";
import type { ApiResponse } from "@starter/types";

export interface PaginatedToursResponse {
  tours: ITour[];
  total: number;
  page: number;
  totalPages: number;
}

export interface PaginatedBlogsResponse {
  blogs: IBlog[];
  total: number;
  page: number;
  totalPages: number;
}

export interface TourWithRelatedBlogs extends ITour {
  relatedBlogs?: IBlog[];
}

export interface DestinationWithTours extends IDestination {
  tours?: ITour[];
}

export interface CountryWithDetails extends ICountry {
  destinations?: IDestination[];
  featuredTours?: ITour[];
}

export interface BlogWithArticles extends IBlog {
  relatedArticles?: IBlog[];
}

// -----------------------------------------------------------------------------
// Countries
// -----------------------------------------------------------------------------
export async function getCountries(all = false): Promise<ICountry[]> {
  const res = await api.get<ApiResponse<ICountry[]>>("/api/countries", {
    params: { all: all ? "true" : undefined },
  });
  return res.data.data || [];
}

export async function getCountryBySlug(slug: string): Promise<CountryWithDetails> {
  const res = await api.get<ApiResponse<CountryWithDetails>>(`/api/countries/${slug}`);
  return res.data.data!;
}

// -----------------------------------------------------------------------------
// Destinations
// -----------------------------------------------------------------------------
export async function getDestinations(options?: {
  country?: string;
  isFeatured?: boolean;
}): Promise<IDestination[]> {
  const res = await api.get<ApiResponse<IDestination[]>>("/api/destinations", {
    params: options,
  });
  return res.data.data || [];
}

export async function getDestinationBySlug(slug: string): Promise<DestinationWithTours> {
  const res = await api.get<ApiResponse<DestinationWithTours>>(`/api/destinations/${slug}`);
  return res.data.data!;
}

// -----------------------------------------------------------------------------
// Tours
// -----------------------------------------------------------------------------
export async function getTours(query?: ITourFilterQuery): Promise<PaginatedToursResponse> {
  const res = await api.get<ApiResponse<PaginatedToursResponse>>("/api/tours", {
    params: query,
  });
  return res.data.data || { tours: [], total: 0, page: 1, totalPages: 0 };
}

export async function getTourBySlug(slug: string): Promise<TourWithRelatedBlogs> {
  const res = await api.get<ApiResponse<TourWithRelatedBlogs>>(`/api/tours/${slug}`);
  return res.data.data!;
}

// -----------------------------------------------------------------------------
// Blogs & Guides
// -----------------------------------------------------------------------------
export async function getBlogs(params?: {
  category?: string;
  country?: string;
  destination?: string;
  tag?: string;
  search?: string;
  isFeatured?: boolean;
  page?: number;
  limit?: number;
}): Promise<PaginatedBlogsResponse> {
  const res = await api.get<ApiResponse<PaginatedBlogsResponse>>("/api/blogs", {
    params,
  });
  return res.data.data || { blogs: [], total: 0, page: 1, totalPages: 0 };
}

export async function getBlogBySlug(slug: string): Promise<BlogWithArticles> {
  const res = await api.get<ApiResponse<BlogWithArticles>>(`/api/blogs/${slug}`);
  return res.data.data!;
}

// -----------------------------------------------------------------------------
// Bookings & Inquiries
// -----------------------------------------------------------------------------
export async function createBooking(data: CreateBookingDTO): Promise<IBooking> {
  const res = await api.post<ApiResponse<IBooking>>("/api/bookings", data);
  return res.data.data!;
}

export async function getBookingByReference(ref: string): Promise<IBooking> {
  const res = await api.get<ApiResponse<IBooking>>(`/api/bookings/ref/${ref}`);
  return res.data.data!;
}

export async function getUserBookings(): Promise<IBooking[]> {
  const res = await api.get<ApiResponse<IBooking[]>>("/api/bookings/my-bookings");
  return res.data.data || [];
}

export async function createInquiry(data: CreateInquiryDTO): Promise<IInquiry> {
  const res = await api.post<ApiResponse<IInquiry>>("/api/inquiries", data);
  return res.data.data!;
}
