import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { ITourFilterQuery, CreateBookingDTO, CreateInquiryDTO } from "@starter/types";
import {
  getCountries,
  getCountryBySlug,
  getDestinations,
  getDestinationBySlug,
  getTours,
  getTourBySlug,
  getBlogs,
  getBlogBySlug,
  createBooking,
  getBookingByReference,
  getUserBookings,
  createInquiry,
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
