/**
 * Tour & Expedition domain entity, enums, and contracts.
 */

export const TOUR_DIFFICULTY = {
  EASY: "easy",
  MODERATE: "moderate",
  CHALLENGING: "challenging",
  STRENUOUS: "strenuous",
  EXTREME: "extreme",
} as const;

export type TourDifficulty = (typeof TOUR_DIFFICULTY)[keyof typeof TOUR_DIFFICULTY];

export const ACTIVITY_TYPE = {
  TREKKING: "trekking",
  PEAK_CLIMBING: "peak_climbing",
  EXPEDITION: "expedition",
  CULTURAL_TOUR: "cultural_tour",
  WILDLIFE_SAFARI: "wildlife_safari",
  HELICOPTER_TOUR: "helicopter_tour",
} as const;

export type ActivityType = (typeof ACTIVITY_TYPE)[keyof typeof ACTIVITY_TYPE];

export const ACCOMMODATION_TYPE = {
  TEAHOUSE: "teahouse",
  CAMPING: "camping",
  HOTEL_LODGE: "hotel_lodge",
  LUXURY_RESORT: "luxury_resort",
} as const;

export type AccommodationType = (typeof ACCOMMODATION_TYPE)[keyof typeof ACCOMMODATION_TYPE];

export interface IItineraryDay {
  dayNumber: number;
  title: string;
  description: string;
  elevationMeters?: number;
  distanceKm?: number;
  walkingHours?: number;
  accommodation?: AccommodationType | string;
  meals?: string[]; // e.g. ["Breakfast", "Lunch", "Dinner"]
}

export interface ITourDeparture {
  id?: string;
  startDate: string; // ISO date YYYY-MM-DD
  endDate: string;
  totalSeats: number;
  bookedSeats: number;
  priceOverrideUsd?: number;
  status: "guaranteed" | "filling_fast" | "closed";
}

export interface ITourFAQ {
  question: string;
  answer: string;
}

export interface ITour {
  id: string;
  title: string;
  url: string;
  slug: string;
  countryId: string;
  destinationId: string;
  activityType: ActivityType;
  difficulty: TourDifficulty;
  durationDays: number;
  maxAltitudeMeters: number;
  basePriceUsd: number;
  groupSizeMin: number;
  groupSizeMax: number;
  startingPoint: string;
  endingPoint: string;
  bestSeasons: string[];
  coverImage: string;
  thumbnailImage?: string;
  galleryImages: string[];
  overview: string;
  highlights: string[];
  itinerary: IItineraryDay[];
  included: string[];
  excluded: string[];
  packingList?: string[];
  faqs?: ITourFAQ[];
  departures?: ITourDeparture[];
  isFeatured: boolean;
  isPublished: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface ITourFilterQuery {
  country?: string;
  destination?: string;
  activity?: ActivityType;
  difficulty?: TourDifficulty;
  minPrice?: number;
  maxPrice?: number;
  minDays?: number;
  maxDays?: number;
  maxAltitude?: number;
  search?: string;
  isFeatured?: boolean;
  sort?: "price_asc" | "price_desc" | "duration_asc" | "duration_desc" | "altitude_desc" | "newest";
  page?: number;
  limit?: number;
  includeUnpublished?: boolean;
}

export type CreateTourDTO = Omit<ITour, "id" | "createdAt" | "updatedAt">;
export type UpdateTourDTO = Partial<CreateTourDTO>;
export interface BatchDeleteToursDTO {
  ids: string[];
}
