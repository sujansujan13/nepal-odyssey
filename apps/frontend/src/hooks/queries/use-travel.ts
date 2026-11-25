import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { ITourFilterQuery, CreateBookingDTO, CreateInquiryDTO, ITour, IBlog, IDestination } from "@starter/types";
import {
  getCountries,
  getCountryBySlug,
  getDestinations,
  getDestinationBySlug,
  getDestinationById,
  getTours,
  getTourBySlug,
  getTourById,
  getBlogs,
  getBlogBySlug,
  getBlogById,
  createBooking,
  getBookingByReference,
  getUserBookings,
  createInquiry,
  getAllBookingsAdmin,
  updateBookingStatusAdmin,
  getAllInquiriesAdmin,
  updateInquiryStatusAdmin,
  createTourAdmin,
  updateTourAdmin,
  deleteTourAdmin,
  deleteToursBatchAdmin,
  createBlogAdmin,
  updateBlogAdmin,
  deleteBlogAdmin,
  deleteBlogsBatchAdmin,
  createDestinationAdmin,
  updateDestinationAdmin,
  deleteDestinationAdmin,
} from "@/lib/api/travel.api";

export const travelKeys = {
  all: ["travel"] as const,
  countries: () => [...travelKeys.all, "countries"] as const,
  country: (slug: string) => [...travelKeys.all, "country", slug] as const,
  destinations: (options?: { country?: string; isFeatured?: boolean }) =>
    [...travelKeys.all, "destinations", options] as const,
  destination: (slug: string) => [...travelKeys.all, "destination", slug] as const,
  tours: (query?: ITourFilterQuery) => [...travelKeys.all, "tours", query] as const,
  tour: (slug: string) => [...travelKeys.all, "tour", slug] as const,
  blogs: (params?: Record<string, any>) => [...travelKeys.all, "blogs", params] as const,
  blog: (slug: string) => [...travelKeys.all, "blog", slug] as const,
  booking: (ref: string) => [...travelKeys.all, "booking", ref] as const,
  userBookings: () => [...travelKeys.all, "user-bookings"] as const,
  adminBookings: (params?: Record<string, any>) => [...travelKeys.all, "admin-bookings", params] as const,
  adminInquiries: (params?: Record<string, any>) => [...travelKeys.all, "admin-inquiries", params] as const,
};

export function useCountries(all = false) {
  return useQuery({
    queryKey: [...travelKeys.countries(), { all }],
    queryFn: () => getCountries(all),
    staleTime: 1000 * 60 * 5, // 5 min
  });
}

export function useCountry(slug: string) {
  return useQuery({
    queryKey: travelKeys.country(slug),
    queryFn: () => getCountryBySlug(slug),
    enabled: Boolean(slug),
  });
}

export function useDestinations(options?: { country?: string; isFeatured?: boolean }) {
  return useQuery({
    queryKey: travelKeys.destinations(options),
    queryFn: () => getDestinations(options),
    staleTime: 1000 * 60 * 5,
  });
}

export function useDestination(slug: string) {
  return useQuery({
    queryKey: travelKeys.destination(slug),
    queryFn: () => getDestinationBySlug(slug),
    enabled: Boolean(slug),
  });
}

export function useTours(query?: ITourFilterQuery) {
  return useQuery({
    queryKey: travelKeys.tours(query),
    queryFn: () => getTours(query),
    placeholderData: (prev) => prev,
    staleTime: 1000 * 60, // 1 min
  });
}

export function useTour(slug: string) {
  return useQuery({
    queryKey: travelKeys.tour(slug),
    queryFn: () => getTourBySlug(slug),
    enabled: Boolean(slug),
  });
}

export function useBlogs(params?: Record<string, any>) {
  return useQuery({
    queryKey: travelKeys.blogs(params),
    queryFn: () => getBlogs(params),
    staleTime: 1000 * 60 * 2,
  });
}

export function useBlog(slug: string) {
  return useQuery({
    queryKey: travelKeys.blog(slug),
    queryFn: () => getBlogBySlug(slug),
    enabled: Boolean(slug),
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateBookingDTO) => createBooking(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: travelKeys.all });
    },
  });
}

export function useCreateInquiry() {
  return useMutation({
    mutationFn: (data: CreateInquiryDTO) => createInquiry(data),
  });
}

export function useBooking(reference: string) {
  return useQuery({
    queryKey: travelKeys.booking(reference),
    queryFn: () => getBookingByReference(reference),
    enabled: Boolean(reference),
    retry: 1,
  });
}

export function useUserBookings() {
  return useQuery({
    queryKey: travelKeys.userBookings(),
    queryFn: () => getUserBookings(),
  });
}

// -----------------------------------------------------------------------------
// Admin CMS Hooks
// -----------------------------------------------------------------------------
export function useAdminBookings(params?: { status?: string; page?: number; limit?: number }) {
  return useQuery({
    queryKey: travelKeys.adminBookings(params),
    queryFn: () => getAllBookingsAdmin(params),
  });
}

export function useUpdateBookingStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: { bookingStatus?: string; paymentStatus?: string; adminNotes?: string };
    }) => updateBookingStatusAdmin(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: travelKeys.all });
    },
  });
}

export function useAdminInquiries(params?: { status?: string; page?: number; limit?: number }) {
  return useQuery({
    queryKey: travelKeys.adminInquiries(params),
    queryFn: () => getAllInquiriesAdmin(params),
  });
}

export function useUpdateInquiryStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: { status: string; notes?: string };
    }) => updateInquiryStatusAdmin(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: travelKeys.all });
    },
  });
}

export function useCreateTour() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<ITour>) => createTourAdmin(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: travelKeys.all });
    },
  });
}

export function useUpdateTour() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ITour> }) => updateTourAdmin(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: travelKeys.all });
    },
  });
}

export function useDeleteTour() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteTourAdmin(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: travelKeys.all });
    },
  });
}

export function useDeleteToursBatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (ids: string[]) => deleteToursBatchAdmin(ids),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: travelKeys.all });
    },
  });
}

export function useCreateBlog() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<IBlog>) => createBlogAdmin(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: travelKeys.all });
    },
  });
}

export function useUpdateBlog() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<IBlog> }) => updateBlogAdmin(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: travelKeys.all });
    },
  });
}

export function useDeleteBlog() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteBlogAdmin(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: travelKeys.all });
    },
  });
}

export function useDeleteBlogsBatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (ids: string[]) => deleteBlogsBatchAdmin(ids),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: travelKeys.all });
    },
  });
}

export function useTourById(id: string) {
  return useQuery({
    queryKey: [...travelKeys.all, "tour-by-id", id],
    queryFn: () => getTourById(id),
    enabled: Boolean(id),
  });
}

export function useBlogById(id: string) {
  return useQuery({
    queryKey: [...travelKeys.all, "blog-by-id", id],
    queryFn: () => getBlogById(id),
    enabled: Boolean(id),
  });
}

export function useDestinationById(id: string) {
  return useQuery({
    queryKey: [...travelKeys.all, "destination-by-id", id],
    queryFn: () => getDestinationById(id),
    enabled: Boolean(id),
  });
}

export function useCreateDestination() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<IDestination>) => createDestinationAdmin(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: travelKeys.all });
    },
  });
}

export function useUpdateDestination() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<IDestination> }) =>
      updateDestinationAdmin(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: travelKeys.all });
    },
  });
}

export function useDeleteDestination() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteDestinationAdmin(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: travelKeys.all });
    },
  });
}

export function useDeleteDestinationsBatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map((id) => deleteDestinationAdmin(id)));
      return { deletedCount: ids.length, success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: travelKeys.all });
    },
  });
}
