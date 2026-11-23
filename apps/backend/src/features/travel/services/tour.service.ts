import { Tour } from "../models/tour.model.js";
import { Country } from "../models/country.model.js";
import { Destination } from "../models/destination.model.js";
import { Blog } from "../models/blog.model.js";
import { ApiError } from "../../../errors/api-error.js";
import type {
  CreateTourInput,
  UpdateTourInput,
  TourFilterQueryInput,
} from "@starter/validations";

export const tourService = {
  async listTours(query: TourFilterQueryInput, includeUnpublished = false) {
    const filter: Record<string, any> = {};

    if (!includeUnpublished && query.includeUnpublished !== true) {
      filter.isPublished = true;
    }

    if (query.country) {
      const country = await Country.findOne({
        slug: query.country.toLowerCase(),
      });
      if (country) {
        filter.countryId = country._id;
      } else {
        return { tours: [], total: 0, page: query.page, totalPages: 0 };
      }
    }

    if (query.destination) {
      const destination = await Destination.findOne({
        slug: query.destination.toLowerCase(),
      });
      if (destination) {
        filter.destinationId = destination._id;
      } else {
        return { tours: [], total: 0, page: query.page, totalPages: 0 };
      }
    }

    if (query.activity) {
      filter.activityType = query.activity;
    }

    if (query.difficulty) {
      filter.difficulty = query.difficulty;
    }

    if (typeof query.isFeatured === "boolean") {
      filter.isFeatured = query.isFeatured;
    }

    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      filter.basePriceUsd = {};
      if (query.minPrice !== undefined)
        filter.basePriceUsd.$gte = query.minPrice;
      if (query.maxPrice !== undefined)
        filter.basePriceUsd.$lte = query.maxPrice;
    }

    if (query.minDays !== undefined || query.maxDays !== undefined) {
      filter.durationDays = {};
      if (query.minDays !== undefined) filter.durationDays.$gte = query.minDays;
      if (query.maxDays !== undefined) filter.durationDays.$lte = query.maxDays;
    }

    if (query.maxAltitude !== undefined) {
      filter.maxAltitudeMeters = { $lte: query.maxAltitude };
    }

    if (query.search?.trim()) {
      const term = query.search.trim();
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { title: { $regex: escaped, $options: "i" } },
        { slug: { $regex: escaped, $options: "i" } },
        { overview: { $regex: escaped, $options: "i" } },
      ];
    }

    // Sort order
    let sortOptions: Record<string, 1 | -1> = { isFeatured: -1, createdAt: -1 };
    switch (query.sort) {
      case "price_asc":
        sortOptions = { basePriceUsd: 1 };
        break;
      case "price_desc":
        sortOptions = { basePriceUsd: -1 };
        break;
      case "duration_asc":
        sortOptions = { durationDays: 1 };
        break;
      case "duration_desc":
        sortOptions = { durationDays: -1 };
        break;
      case "altitude_desc":
        sortOptions = { maxAltitudeMeters: -1 };
        break;
      case "newest":
        sortOptions = { createdAt: -1 };
        break;
    }

    const page = query.page || 1;
    const limit = query.limit || 12;
    const skip = (page - 1) * limit;

    const [tours, total] = await Promise.all([
      Tour.find(filter)
        .populate("countryId", "name slug code")
        .populate("destinationId", "name slug")
        .select("-faqs -packingList")
        .sort(sortOptions)
        .skip(skip)
        .limit(limit),
      Tour.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      tours,
      total,
      page,
      totalPages,
    };
  },

  async getTourBySlug(slug: string) {
    const tour = await Tour.findOne({ slug: slug.toLowerCase() })
      .populate("countryId", "name slug code tagline")
      .populate("destinationId", "name slug permitsRequired climateInfo");

    if (!tour) {
      throw ApiError.notFound(`Tour with slug '${slug}' not found`);
    }

    // Fetch related blog articles that link to this tour
    const relatedBlogs = await Blog.find({
      $or: [
        { relatedTourIds: tour._id },
        { relatedDestinationId: tour.destinationId },
      ],
      isPublished: true,
    })
      .select("title slug excerpt coverImage readingTimeMinutes publishedAt")
      .limit(3);

    return {
      ...tour.toJSON(),
      relatedBlogs,
    };
  },

  async getTourById(id: string) {
    const tour = await Tour.findById(id)
      .populate("countryId", "name slug code")
      .populate("destinationId", "name slug");
    if (!tour) {
      throw ApiError.notFound("Tour not found");
    }
    return tour;
  },

  async createTour(input: CreateTourInput) {
    const [country, destination] = await Promise.all([
      Country.findById(input.countryId),
      Destination.findById(input.destinationId),
    ]);

    if (!country) throw ApiError.notFound("Referenced country does not exist");
    if (!destination)
      throw ApiError.notFound("Referenced destination does not exist");

    const slugExists = await Tour.findOne({ slug: input.slug });
    if (slugExists) {
      throw ApiError.conflict("A tour with this slug already exists");
    }

    return Tour.create(input);
  },

  async updateTour(id: string, input: UpdateTourInput) {
    const tour = await Tour.findById(id);
    if (!tour) {
      throw ApiError.notFound("Tour not found");
    }

    if (input.slug && input.slug !== tour.slug) {
      const slugExists = await Tour.findOne({
        slug: input.slug,
        _id: { $ne: id },
      });
      if (slugExists) {
        throw ApiError.conflict("Slug is already taken by another tour");
      }
    }

    if (input.countryId) {
      const country = await Country.findById(input.countryId);
      if (!country)
        throw ApiError.notFound("Referenced country does not exist");
    }

    if (input.destinationId) {
      const destination = await Destination.findById(input.destinationId);
      if (!destination)
        throw ApiError.notFound("Referenced destination does not exist");
    }

    Object.assign(tour, input);
    await tour.save();
    return tour;
  },

  async deleteTour(id: string) {
    const tour = await Tour.findByIdAndDelete(id);
    if (!tour) {
      throw ApiError.notFound("Tour not found");
    }
    return {
      success: true,
      message: `Tour '${tour.title}' deleted successfully`,
    };
  },

  async deleteToursBatch(ids: string[]) {
    const result = await Tour.deleteMany({ _id: { $in: ids } });
    return {
      deletedCount: result.deletedCount,
      success: true,
      message: `Successfully deleted ${result.deletedCount} tour(s)`,
    };
  },
};
