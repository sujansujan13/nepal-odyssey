/**
 * Blog and Travel Guide domain contracts.
 */

export const BLOG_CATEGORY = {
  TRAVEL_GUIDE: "travel_guide",
  GEAR_AND_PREP: "gear_and_prep",
  CULTURE_AND_HISTORY: "culture_and_history",
  TIPS_AND_SAFETY: "tips_and_safety",
  EXPEDITION_STORIES: "expedition_stories",
} as const;

export type BlogCategory = (typeof BLOG_CATEGORY)[keyof typeof BLOG_CATEGORY];

export interface IBlogAuthor {
  name: string;
  role: string;
  avatarUrl?: string;
}

export interface IBlog {
  id: string;
  title: string;
  url: string;
  slug: string;
  excerpt: string;
  content: string; // Markdown or rich text
  coverImage: string;
  author: IBlogAuthor;
  category: BlogCategory;
  tags: string[];
  readingTimeMinutes: number;
  relatedCountryId?: string;
  relatedDestinationId?: string;
  relatedTourIds?: string[];
  isFeatured: boolean;
  isPublished: boolean;
  publishedAt: Date | string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export type CreateBlogDTO = Omit<IBlog, "id" | "createdAt" | "updatedAt">;
export type UpdateBlogDTO = Partial<CreateBlogDTO>;
export interface BatchDeleteBlogsDTO {
  ids: string[];
}
