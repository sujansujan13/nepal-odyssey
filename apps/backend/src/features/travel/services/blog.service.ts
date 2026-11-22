import { Blog } from "../models/blog.model.js";
import { Tour } from "../models/tour.model.js";
import { Destination } from "../models/destination.model.js";
import { Country } from "../models/country.model.js";
import { ApiError } from "../../../errors/api-error.js";
import type { CreateBlogInput, UpdateBlogInput, BlogFilterQueryInput } from "@starter/validations";

export const blogService = {
  async listBlogs(query: BlogFilterQueryInput, includeUnpublished = false) {
    const filter: Record<string, any> = {};

    if (!includeUnpublished) {
      filter.isPublished = true;
    }

    if (query.category) {
      filter.category = query.category;
    }

    if (query.country) {
      const country = await Country.findOne({ slug: query.country.toLowerCase() });
      if (country) filter.relatedCountryId = country._id;
    }

    if (query.destination) {
      const destination = await Destination.findOne({ slug: query.destination.toLowerCase() });
      if (destination) filter.relatedDestinationId = destination._id;
    }

    if (query.tourId) {
      filter.relatedTourIds = query.tourId;
    }

    if (query.tag) {
      filter.tags = query.tag.toLowerCase();
    }

    if (typeof query.isFeatured === "boolean") {
      filter.isFeatured = query.isFeatured;
    }

    if (query.search?.trim()) {
      filter.$text = { $search: query.search.trim() };
    }

    const page = query.page || 1;
    const limit = query.limit || 9;
    const skip = (page - 1) * limit;

    const [blogs, total] = await Promise.all([
      Blog.find(filter)
        .populate("relatedCountryId", "name slug")
        .populate("relatedDestinationId", "name slug")
        .select("-content")
        .sort({ publishedAt: -1 })
        .skip(skip)
        .limit(limit),
      Blog.countDocuments(filter),
    ]);

    return {
      blogs,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  },

  async getBlogBySlug(slug: string) {
    const blog = await Blog.findOne({ slug: slug.toLowerCase() })
      .populate("relatedCountryId", "name slug code")
      .populate("relatedDestinationId", "name slug")
      .populate(
        "relatedTourIds",
        "title slug durationDays maxAltitudeMeters difficulty basePriceUsd coverImage activityType",
      );

    if (!blog) {
      throw ApiError.notFound(`Blog article with slug '${slug}' not found`);
    }

    // Related blogs in the same category
    const relatedArticles = await Blog.find({
      category: blog.category,
      slug: { $ne: blog.slug },
      isPublished: true,
    })
      .select("title slug excerpt coverImage readingTimeMinutes publishedAt")
      .limit(3);

    return {
      ...blog.toJSON(),
      relatedArticles,
    };
  },

  async getBlogById(id: string) {
    const blog = await Blog.findById(id)
      .populate("relatedCountryId", "name slug code")
      .populate("relatedDestinationId", "name slug")
      .populate(
        "relatedTourIds",
        "title slug durationDays maxAltitudeMeters difficulty basePriceUsd coverImage activityType",
      );

    if (!blog) {
      throw ApiError.notFound(`Blog article with ID '${id}' not found`);
    }

    return blog;
  },

  async createBlog(input: CreateBlogInput) {
    const slugExists = await Blog.findOne({ slug: input.slug });
    if (slugExists) {
      throw ApiError.conflict("A blog with this slug already exists");
    }

    // Validate relationships if present
    if (input.relatedTourIds && input.relatedTourIds.length > 0) {
      const toursCount = await Tour.countDocuments({ _id: { $in: input.relatedTourIds } });
      if (toursCount !== input.relatedTourIds.length) {
        throw ApiError.badRequest("One or more referenced tours do not exist");
      }
    }

    return Blog.create(input);
  },

  async updateBlog(id: string, input: UpdateBlogInput) {
    const blog = await Blog.findById(id);
    if (!blog) {
      throw ApiError.notFound("Blog not found");
    }

    if (input.slug && input.slug !== blog.slug) {
      const slugExists = await Blog.findOne({ slug: input.slug, _id: { $ne: id } });
      if (slugExists) {
        throw ApiError.conflict("Slug is already taken by another blog post");
      }
    }

    Object.assign(blog, input);
    await blog.save();
    return blog;
  },

  async deleteBlog(id: string) {
    const blog = await Blog.findByIdAndDelete(id);
    if (!blog) {
      throw ApiError.notFound("Blog not found");
    }
    return { success: true, message: `Blog '${blog.title}' deleted successfully` };
  },
};
