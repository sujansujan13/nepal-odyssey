import { Destination } from "../models/destination.model.js";
import { Country } from "../models/country.model.js";
import { Tour } from "../models/tour.model.js";
import { ApiError } from "../../../errors/api-error.js";
import type { CreateDestinationInput, UpdateDestinationInput } from "@starter/validations";

export const destinationService = {
  async listDestinations(options?: { countrySlug?: string; isFeatured?: boolean }) {
    const filter: Record<string, any> = {};

    if (options?.countrySlug) {
      const country = await Country.findOne({ slug: options.countrySlug.toLowerCase() });
      if (!country) {
        throw ApiError.notFound(`Country with slug '${options.countrySlug}' not found`);
      }
      filter.countryId = country._id;
    }

    if (typeof options?.isFeatured === "boolean") {
      filter.isFeatured = options.isFeatured;
    }

    return Destination.find(filter)
      .populate("countryId", "name slug code")
      .sort({ order: 1, name: 1 });
  },

  async getDestinationBySlug(slug: string) {
    const destination = await Destination.findOne({ slug: slug.toLowerCase() }).populate(
      "countryId",
      "name slug code",
    );
    if (!destination) {
      throw ApiError.notFound(`Destination with slug '${slug}' not found`);
    }

    // Fetch tours in this destination
    const tours = await Tour.find({
      destinationId: destination._id,
      isPublished: true,
    })
      .select("title slug durationDays maxAltitudeMeters difficulty basePriceUsd coverImage activityType isFeatured")
      .sort({ isFeatured: -1, basePriceUsd: 1 });

    return {
      ...destination.toJSON(),
      tours,
    };
  },

  async getDestinationById(id: string) {
    const destination = await Destination.findById(id).populate("countryId", "name slug code");
    if (!destination) {
      throw ApiError.notFound(`Destination with ID '${id}' not found`);
    }
    return destination;
  },

  async createDestination(input: CreateDestinationInput) {
    const country = await Country.findById(input.countryId);
    if (!country) {
      throw ApiError.notFound("Referenced country does not exist");
    }

    const slugExists = await Destination.findOne({ slug: input.slug });
    if (slugExists) {
      throw ApiError.conflict("Destination with this slug already exists");
    }

    return Destination.create(input);
  },

  async updateDestination(id: string, input: UpdateDestinationInput) {
    const destination = await Destination.findById(id);
    if (!destination) {
      throw ApiError.notFound("Destination not found");
    }

    if (input.countryId) {
      const country = await Country.findById(input.countryId);
      if (!country) {
        throw ApiError.notFound("Referenced country does not exist");
      }
    }

    if (input.slug && input.slug !== destination.slug) {
      const slugExists = await Destination.findOne({ slug: input.slug, _id: { $ne: id } });
      if (slugExists) {
        throw ApiError.conflict("Slug is already taken by another destination");
      }
    }

    Object.assign(destination, input);
    await destination.save();
    return destination;
  },

  async deleteDestination(id: string) {
    const tourCount = await Tour.countDocuments({ destinationId: id });
    if (tourCount > 0) {
      throw ApiError.badRequest(
        `Cannot delete destination: It is referenced by ${tourCount} tour(s). Remove them first.`,
      );
    }

    const destination = await Destination.findByIdAndDelete(id);
    if (!destination) {
      throw ApiError.notFound("Destination not found");
    }
    return { success: true, message: `Destination '${destination.name}' deleted successfully` };
  },
};
