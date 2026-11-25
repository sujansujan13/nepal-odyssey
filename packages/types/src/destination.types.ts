/**
 * Destination / Region domain entity and contracts.
 */

export interface IDestination {
  id: string;
  countryId: string;
  name: string;
  url: string;
  slug: string;
  heroImage: string;
  description: string;
  content?: string;
  climateInfo?: string;
  permitsRequired: string[];
  bestSeasons: string[];
  highlights: string[];
  isFeatured: boolean;
  order: number;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export type CreateDestinationDTO = Omit<IDestination, "id" | "createdAt" | "updatedAt">;
export type UpdateDestinationDTO = Partial<CreateDestinationDTO>;
