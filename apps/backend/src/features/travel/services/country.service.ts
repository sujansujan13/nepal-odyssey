import { Country } from "../models/country.model.js";
import { Destination } from "../models/destination.model.js";
import { Tour } from "../models/tour.model.js";
import { ApiError } from "../../../errors/api-error.js";
import type { CreateCountryInput, UpdateCountryInput } from "@starter/validations";

export const countryService = {
  async listCountries(onlyActive = true) {
    const filter = onlyActive ? { isActive: true } : {};
    return Country.find(filter).sort({ order: 1, name: 1 });
  },

  async getCountryBySlug(slug: string) {
    const country = await Country.findOne({ slug: slug.toLowerCase() });
    if (!country) {
      throw ApiError.notFound(`Country with slug '${slug}' not found`);
    }

    // Also fetch associated active destinations and featured tours
    const destinations = await Destination.find({
      countryId: country._id,
    }).sort({ order: 1, name: 1 });

    const featuredTours = await Tour.find({
      countryId: country._id,
      isPublished: true,
      isFeatured: true,
    })
      .select("title slug durationDays maxAltitudeMeters difficulty basePriceUsd coverImage activityType")
      .limit(6);

    return {
      ...country.toJSON(),
      destinations,
      featuredTours,
    };
  },

  async createCountry(input: CreateCountryInput) {
    const existing = await Country.findOne({
      $or: [{ slug: input.slug }, { code: input.code.toUpperCase() }],
    });
    if (existing) {
      throw ApiError.conflict("A country with this slug or code already exists");
    }

    return Country.create({
      ...input,
      code: input.code.toUpperCase(),
    });
  },

  async updateCountry(id: string, input: UpdateCountryInput) {
    const country = await Country.findById(id);
    if (!country) {
      throw ApiError.notFound("Country not found");
    }

    if (input.slug && input.slug !== country.slug) {
      const slugExists = await Country.findOne({ slug: input.slug, _id: { $ne: id } });
      if (slugExists) {
        throw ApiError.conflict("Slug is already taken by another country");
      }
    }

    if (input.code && input.code !== country.code) {
      const codeExists = await Country.findOne({
        code: input.code.toUpperCase(),
        _id: { $ne: id },
      });
      if (codeExists) {
        throw ApiError.conflict("Country code is already taken");
      }
      input.code = input.code.toUpperCase();
    }

    Object.assign(country, input);
    await country.save();
    return country;
  },

  async deleteCountry(id: string) {
    const destinationCount = await Destination.countDocuments({ countryId: id });
    if (destinationCount > 0) {
      throw ApiError.badRequest(
        `Cannot delete country: It still contains ${destinationCount} destination(s). Remove them first.`,
      );
    }

    const country = await Country.findByIdAndDelete(id);
    if (!country) {
      throw ApiError.notFound("Country not found");
    }
    return { success: true, message: `Country '${country.name}' deleted successfully` };
  },
};
