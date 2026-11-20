import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { HeroSection } from "./_components/hero-section";
import { FeaturedTours } from "./_components/featured-tours";
import { DestinationStrip } from "./_components/destination-strip";
import { BrandPillars } from "./_components/brand-pillars";
import { LatestStories } from "./_components/latest-stories";

export const metadata: Metadata = {
  title: "Nepal Odyssey — Bespoke Himalayan Expeditions & Treks",
  description:
    "Curated high-altitude mountaineering, teahouse treks, and cultural journeys in Nepal, Bhutan, and Tibet with doctor-backed safety and certified Sherpa guides.",
};

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

const travelAgencySchema = {
  "@context": "https://schema.org",
  "@type": "TravelAgency",
  name: "Nepal Odyssey Expeditions",
  url: siteUrl,
  image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=2070",
  description:
    "Luxury and adventure expedition operator specializing in Everest Base Camp, Annapurna Circuit, Upper Mustang, and Bhutan cultural treks.",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Thamel Marg",
    addressLocality: "Kathmandu",
    postalCode: "44600",
    addressCountry: "NP",
  },
  priceRange: "$$$",
  currenciesAccepted: "USD, EUR, GBP, NPR",
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={travelAgencySchema} />
      <main className="flex flex-col">
        <HeroSection />
        <FeaturedTours />
        <DestinationStrip />
        <BrandPillars />
        <LatestStories />
      </main>
    </>
  );
}
