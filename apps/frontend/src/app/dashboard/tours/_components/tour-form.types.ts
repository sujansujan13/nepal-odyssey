import type {
  IItineraryDay,
  ITourFAQ,
  ActivityType,
  TourDifficulty,
} from "@starter/types";

export interface TourFormData {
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
  isPublished: boolean;
  isFeatured: boolean;
  coverImage: string;
  thumbnailImage: string;
  galleryImages: string[];
  overview: string;
  descriptionMarkdown: string;
  highlights: string;
  included: string;
  excluded: string;
  packingList: string;
  itinerary: IItineraryDay[];
  faqs: ITourFAQ[];
}

export type TourFormTab =
  | "overview"
  | "logistics"
  | "media"
  | "specs"
  | "itinerary"
  | "faqs";

export const DEFAULT_TOUR_FORM_VALUES: TourFormData = {
  title: "",
  url: "",
  slug: "",
  countryId: "",
  destinationId: "",
  activityType: "trekking",
  difficulty: "challenging",
  durationDays: 14,
  maxAltitudeMeters: 5364,
  basePriceUsd: 2500,
  groupSizeMin: 1,
  groupSizeMax: 12,
  startingPoint: "Kathmandu",
  endingPoint: "Kathmandu",
  bestSeasons: ["Spring", "Autumn"],
  isPublished: true,
  isFeatured: false,
  coverImage: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1200",
  thumbnailImage: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=600",
  galleryImages: [],
  overview: "A classic high-altitude Himalayan journey through Sherpa valleys.",
  descriptionMarkdown:
    "## Expedition Highlights\n\n- Acclimatization pacing built by high-altitude specialists.\n- Cultural immersion in historic mountain monasteries.",
  highlights:
    "- **Personal Sherpa guidance** throughout the journey\n- Comprehensive **altitude acclimatization pacing** with rest days\n- Panoramic Himalayan vistas of **Everest, Lhotse, and Ama Dablam**",
  included:
    "- All teahouse lodges & high mountain camps\n- Sagarmatha National Park and Khumbu Pasang Lhamu permits\n- Domestic scheduled mountain flights (Kathmandu ↔ Lukla)\n- Certified **Wilderness First Responder (WFR)** expedition leader & porters",
  excluded:
    "- International airfare to and from Kathmandu\n- Mandatory high-altitude travel & medical helicopter evacuation insurance\n- Personal trekking gear and sleeping bag (-20°C)\n- Gratuities and tips for mountain guides and porters",
  packingList:
    "- **Thermal Base Layers**: Merino wool tops and bottoms\n- **Insulation Layer**: Down jacket rated to -20°C\n- **Outer Shell**: Waterproof and breathable Gore-Tex jacket and pants\n- **Footwear**: Sturdy, broken-in trekking boots & microspikes\n- **Accessories**: UV400 glacier sunglasses, trekking poles, warm beanie, buff",
  itinerary: [
    {
      dayNumber: 1,
      title: "Arrival in Kathmandu (1,400m)",
      description:
        "Arrive at Tribhuvan International Airport, transfer to hotel, and conduct expedition gear check.",
      elevationMeters: 1400,
      distanceKm: 0,
      walkingHours: 0,
      accommodation: "hotel_lodge",
    },
    {
      dayNumber: 2,
      title: "Flight to Lukla (2,840m) & Trek to Phakding (2,610m)",
      description:
        "Thrilling mountain flight into Tenzing-Hillary Airport and descent along the Dudh Koshi river.",
      elevationMeters: 2610,
      distanceKm: 8,
      walkingHours: 4,
      accommodation: "teahouse",
    },
  ],
  faqs: [
    {
      question: "What level of physical fitness is required for this expedition?",
      answer:
        "Good cardiovascular endurance is essential. We recommend 8-12 weeks of aerobic preparation (hiking with a weighted backpack, running, stair climbing) prior to departure.",
    },
    {
      question: "What medical protocols and emergency evacuations are available?",
      answer:
        "Our guides carry pulse oximeters, emergency oxygen, and portable altitude chambers. In case of acute mountain sickness (AMS), helicopter rescue is coordinated immediately with Kathmandu hospitals.",
    },
    {
      question: "What kind of food and drinking water is provided at teahouses?",
      answer:
        "Wholesome cooked meals including traditional Dal Bhat, soups, noodles, and porridge are provided. We strictly use boiled or UV-filtered water throughout the trail to minimize plastic waste.",
    },
  ],
};
