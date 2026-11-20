/**
 * Country domain entity and contracts.
 */

export interface ICountry {
  id: string;
  name: string;
  slug: string;
  code: string; // ISO 3166-1 alpha-3, e.g. "NPL", "BTN"
  tagline: string;
  overview: string;
  heroImage: string;
  bestTimeToVisit: string;
  visaInfo: string;
  currency: string;
  languages: string[];
  isActive: boolean;
  order: number;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export type CreateCountryDTO = Omit<ICountry, "id" | "createdAt" | "updatedAt">;
export type UpdateCountryDTO = Partial<CreateCountryDTO>;
