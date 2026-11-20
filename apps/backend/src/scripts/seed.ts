/**
 * ==============================================================================
 * CLI Script: Nepal Odyssey Production-Grade Travel Seed Engine
 * ==============================================================================
 * Populates MongoDB with authentic, editorial Himalayan travel datasets:
 * - Countries: Nepal, Bhutan, Tibet
 * - Destinations: Everest (Khumbu), Annapurna, Upper Mustang, Langtang, Paro Valley
 * - Signature Expeditions: Full day-by-day itineraries, altitudes, pricing, departures
 * - Editorial Guides: Altitude safety, packing lists, teahouse culture, seasons
 * - Sample Bookings & Customer Inquiries
 *
 * HOW TO RUN:
 *   $ pnpm seed              (from root or backend)
 *   $ pnpm seed --clean      (wipes travel data first, then reseeds)
 * ==============================================================================
 */

import mongoose from "mongoose";
import { connectDatabase } from "../config/database.js";
import { Country } from "../features/travel/models/country.model.js";
import { Destination } from "../features/travel/models/destination.model.js";
import { Tour } from "../features/travel/models/tour.model.js";
import { Blog } from "../features/travel/models/blog.model.js";
import { Booking } from "../features/travel/models/booking.model.js";
import { Inquiry } from "../features/travel/models/inquiry.model.js";
import {
  TOUR_DIFFICULTY,
  ACTIVITY_TYPE,
  ACCOMMODATION_TYPE,
  BLOG_CATEGORY,
  BOOKING_STATUS,
  PAYMENT_STATUS,
  INQUIRY_BUDGET_TIER,
  INQUIRY_STATUS,
} from "@starter/types";

async function seed() {
  const isClean = process.argv.includes("--clean") || process.argv.includes("-c");

  console.log("\x1b[36m%s\x1b[0m", "\n🏔️  NEPAL ODYSSEY — TRAVEL SEED ENGINE INITIALIZING...\n");

  await connectDatabase();

  if (isClean) {
    console.log("\x1b[33m%s\x1b[0m", "🧹 Cleaning existing travel catalog collections...");
    await Promise.all([
      Tour.deleteMany({}),
      Destination.deleteMany({}),
      Country.deleteMany({}),
      Blog.deleteMany({}),
      Booking.deleteMany({}),
      Inquiry.deleteMany({}),
    ]);
    console.log("✔ Collections cleared.\n");
  }

  // ============================================================================
  // 1. COUNTRIES
  // ============================================================================
  console.log("🌐 Seeding Countries...");

  const nepal = await Country.findOneAndUpdate(
    { slug: "nepal" },
    {
      name: "Nepal",
      slug: "nepal",
      code: "NPL",
      tagline: "The Realm of the Himalayas and Living Heritage",
      overview:
        "Nestled between the peaks of the central Himalayas and the subtropical Terai plains, Nepal is home to eight of the world's fourteen 8,000-meter giants, including Mt. Everest. A sanctuary of ancient Buddhist stupas, medieval Hindu palaces, and pristine alpine wilderness.",
      heroImage:
        "https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1920&auto=format&fit=crop",
      bestTimeToVisit: "March to May (Spring blooms) and October to December (Crystal clear skies)",
      visaInfo: "On-arrival tourist visas available at Tribhuvan International Airport (Kathmandu) for most nationalities (15/30/90 days).",
      currency: "Nepalese Rupee (NPR)",
      languages: ["Nepali", "English", "Tibetan-Burman dialects"],
      isActive: true,
      order: 1,
    },
    { upsert: true, returnDocument: "after" },
  );

  const bhutan = await Country.findOneAndUpdate(
    { slug: "bhutan" },
    {
      name: "Bhutan",
      slug: "bhutan",
      code: "BTN",
      tagline: "The Last Shangri-La of Gross National Happiness",
      overview:
        "The Kingdom of Bhutan preserves an intact Buddhist monarchy tucked deep in the eastern Himalayas. Famed for its cliff-hanging Tiger's Nest monastery, fortress dzongs, zero-carbon environment, and untouched mountain passes.",
      heroImage:
        "https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=1920&auto=format&fit=crop",
      bestTimeToVisit: "September to November (Festivals) and March to May",
      visaInfo: "Visas must be pre-processed through licensed Bhutanese tour operators with the Sustainable Development Fee (SDF).",
      currency: "Bhutanese Ngultrum (BTN / INR parity)",
      languages: ["Dzongkha", "English"],
      isActive: true,
      order: 2,
    },
    { upsert: true, returnDocument: "after" },
  );

  const tibet = await Country.findOneAndUpdate(
    { slug: "tibet" },
    {
      name: "Tibet",
      slug: "tibet",
      code: "TIB",
      tagline: "The Sacred High Plateau & The Roof of the World",
      overview:
        "An immense high-altitude plateau averaging over 4,500 meters, Tibet is the spiritual heartland of Tibetan Buddhism. Dominated by Lhasa's monumental Potala Palace, holy Mt. Kailash, and vast turquoise high-altitude lakes.",
      heroImage:
        "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=1920&auto=format&fit=crop",
      bestTimeToVisit: "May to October (warmer temperatures and higher oxygen levels)",
      visaInfo: "Tibet Travel Permit (TTP) required in addition to Chinese Visa; must travel on an arranged group or private guided tour.",
      currency: "Chinese Yuan (CNY)",
      languages: ["Tibetan", "Mandarin", "English"],
      isActive: true,
      order: 3,
    },
    { upsert: true, returnDocument: "after" },
  );

  console.log(`✔ Countries seeded: Nepal, Bhutan, Tibet\n`);

  // ============================================================================
  // 2. DESTINATIONS
  // ============================================================================
  console.log("📍 Seeding Destinations & Regions...");

  const everestRegion = await Destination.findOneAndUpdate(
    { slug: "everest-region" },
    {
      countryId: nepal._id,
      name: "Everest Region (Khumbu)",
      slug: "everest-region",
      heroImage:
        "https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?q=80&w=1920&auto=format&fit=crop",
      description:
        "The legendary Khumbu valley is the traditional homeland of the Sherpa people and the gateway to Mount Everest (Sagarmatha). Ancient teahouse trails weave beneath towering monoliths: Ama Dablam, Lhotse, Nuptse, and the Khumbu Icefall.",
      climateInfo:
        "High alpine climate. Daytime temperatures in spring/autumn average 10°C to 15°C, dropping to -10°C or -15°C at night above 4,000m.",
      permitsRequired: [
        "Sagarmatha National Park Entry Permit (NPR 3,000)",
        "Khumbu Pasang Lhamu Rural Municipality Entry Permit (NPR 3,000)",
      ],
      bestSeasons: ["Autumn (Oct - Dec)", "Spring (Mar - May)"],
      highlights: [
        "Everest Base Camp (5,364m) and Khumbu Glacier",
        "Kala Patthar (5,545m) sunrise panoramic viewpoint",
        "Tengboche Monastery with morning Buddhist chanting",
        "Namche Bazaar: vibrant Sherpa trading hub",
        "Cobalt-blue glacial waters of Gokyo Lakes",
      ],
      isFeatured: true,
      order: 1,
    },
    { upsert: true, returnDocument: "after" },
  );

  const annapurnaRegion = await Destination.findOneAndUpdate(
    { slug: "annapurna-region" },
    {
      countryId: nepal._id,
      name: "Annapurna Sanctuary & Circuit",
      slug: "annapurna-region",
      heroImage:
        "https://images.unsplash.com/photo-1585409677983-0f6c41ca0c3b?q=80&w=1920&auto=format&fit=crop",
      description:
        "From emerald subtropical paddy fields and dense rhododendron forests to the high arid Tibetan-border plateau of Manang and Mustang, the Annapurna Massif offers the most ecologically diverse trekking on the planet.",
      climateInfo:
        "Varies dramatically from warm temperate valleys (22°C) to freezing conditions over the 5,416m Thorong La Pass.",
      permitsRequired: [
        "Annapurna Conservation Area Project (ACAP) Permit",
        "TIMS (Trekkers' Information Management System) Card",
      ],
      bestSeasons: ["Autumn (Sept - Nov)", "Spring (Mar - May)"],
      highlights: [
        "Thorong La Pass (5,416m): world's widest mountain pass",
        "Annapurna Base Camp (4,130m) 360-degree mountain amphitheater",
        "Sacred temple of Muktinath with 108 stone water sprouts",
        "Poon Hill sunrise across Dhaulagiri and Annapurna ranges",
        "Relaxing natural hot springs at Tatopani",
      ],
      isFeatured: true,
      order: 2,
    },
    { upsert: true, returnDocument: "after" },
  );

  const upperMustang = await Destination.findOneAndUpdate(
    { slug: "upper-mustang" },
    {
      countryId: nepal._id,
      name: "Upper Mustang (The Forbidden Kingdom)",
      slug: "upper-mustang",
      heroImage:
        "https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1920&auto=format&fit=crop",
      description:
        "A hidden enclave of Tibetan culture that remained closed to outsiders until 1992. Characterized by ochre sandstone canyons, ancient 2,000-year-old cliff sky caves, medieval chortens, and the royal walled capital of Lo Manthang.",
      climateInfo:
        "Rain-shadow desert. Unlike other regions, Mustang can be comfortably trekked during the summer monsoon (June to August) with minimal rain.",
      permitsRequired: [
        "Restricted Area Permit (RAP) - $500 for first 10 days",
        "Annapurna Conservation Area Project (ACAP) Permit",
      ],
      bestSeasons: ["Spring (Apr - May)", "Summer (Jun - Aug)", "Autumn (Sep - Nov)"],
      highlights: [
        "The walled capital of Lo Manthang and the King's Palace",
        "14th-century Thubchen and Jampa Gompas with gold-leaf murals",
        "Chhoser Sky Caves carved directly into sandstone cliffs",
        "Tiji Festival: 3-day masked Tibetan Buddhist ceremony",
      ],
      isFeatured: true,
      order: 3,
    },
    { upsert: true, returnDocument: "after" },
  );

  const langtangRegion = await Destination.findOneAndUpdate(
    { slug: "langtang-valley" },
    {
      countryId: nepal._id,
      name: "Langtang Valley & Gosainkunda",
      slug: "langtang-valley",
      heroImage:
        "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1920&auto=format&fit=crop",
      description:
        "Known as 'The Valley of Glaciers', Langtang lies just north of Kathmandu along the Tibetan frontier. Renowned for rich Tamang heritage, dense bamboo forests harboring red pandas, and the sacred high-altitude alpine lakes of Gosainkunda.",
      climateInfo: "Cool alpine temperate; snow coverage at Kyanjin Gompa and Gosainkunda in late winter.",
      permitsRequired: ["Langtang National Park Permit", "TIMS Card"],
      bestSeasons: ["Autumn (Oct - Dec)", "Spring (Mar - May)"],
      highlights: [
        "Kyanjin Gompa (3,870m) and local artisanal yak cheese factory",
        "Ascent of Kyanjin Ri (4,773m) and Tserko Ri (4,984m)",
        "Sacred Gosainkunda Lake (4,380m) dedicated to Lord Shiva",
        "Authentic Tamang heritage teahouse hospitality",
      ],
      isFeatured: false,
      order: 4,
    },
    { upsert: true, returnDocument: "after" },
  );

  const paroBhutan = await Destination.findOneAndUpdate(
    { slug: "paro-punakha-bhutan" },
    {
      countryId: bhutan._id,
      name: "Paro & Punakha Valleys",
      slug: "paro-punakha-bhutan",
      heroImage:
        "https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=1920&auto=format&fit=crop",
      description:
        "The cultural epicenters of western Bhutan, home to the cliffside Paro Taktsang (Tiger's Nest), Punakha Dzong at the confluence of two glacial rivers, and serene pine forests.",
      permitsRequired: ["Bhutan Visa & SDF Endorsement"],
      bestSeasons: ["Autumn (Sep - Nov)", "Spring (Mar - May)"],
      highlights: [
        "Pilgrimage hike to Tiger's Nest (Taktsang) Monastery (3,120m)",
        "Punakha Dzong: The Palace of Great Happiness",
        "Suspension bridge crossing Pho Chhu river",
      ],
      isFeatured: true,
      order: 5,
    },
    { upsert: true, returnDocument: "after" },
  );

  console.log(`✔ Destinations seeded: Everest, Annapurna, Mustang, Langtang, Paro\n`);

  // ============================================================================
  // 3. TOURS & EXPEDITIONS
  // ============================================================================
  console.log("🥾 Seeding Signature Expeditions & Tours...");

  const ebcTrek = await Tour.findOneAndUpdate(
    { slug: "everest-base-camp-kala-patthar" },
    {
      title: "Everest Base Camp & Kala Patthar Summit",
      slug: "everest-base-camp-kala-patthar",
      countryId: nepal._id,
      destinationId: everestRegion._id,
      activityType: ACTIVITY_TYPE.TREKKING,
      difficulty: TOUR_DIFFICULTY.CHALLENGING,
      durationDays: 14,
      maxAltitudeMeters: 5545,
      basePriceUsd: 1850,
      groupSizeMin: 2,
      groupSizeMax: 12,
      startingPoint: "Kathmandu (Scenic flight to Lukla)",
      endingPoint: "Kathmandu (Return flight from Lukla)",
      bestSeasons: ["October", "November", "March", "April", "May"],
      coverImage:
        "https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?q=80&w=1920&auto=format&fit=crop",
      galleryImages: [
        "https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1585409677983-0f6c41ca0c3b?q=80&w=1200&auto=format&fit=crop",
      ],
      overview:
        "Standing at the foot of Mount Everest is a defining journey for every mountaineer and trekker. Our classic 14-day expedition features two dedicated acclimatization days in Namche Bazaar and Dingboche, expert Sherpa leadership, pulse-oximetry medical monitoring, and a sunrise climb of Kala Patthar (5,545m) for panoramic views of Everest, Lhotse, and Nuptse.",
      highlights: [
        "Touch down at Lukla's thrilling mountain airstrip",
        "Ascend through pine and rhododendron trails alongside the Dudh Koshi river",
        "Two acclimatization rest days with high hikes for optimal high-altitude safety",
        "Visit historic Tengboche Monastery beneath the iconic spire of Ama Dablam",
        "Reach Everest Base Camp (5,364m) right next to the active Khumbu Icefall",
        "Pre-dawn summit of Kala Patthar (5,545m) for world-class golden sunrise vistas",
      ],
      itinerary: [
        {
          dayNumber: 1,
          title: "Flight from Kathmandu to Lukla (2,860m) & Trek to Phakding (2,610m)",
          description:
            "Board an exhilarating early morning twin-otter flight into the heart of the Khumbu. Meet your porters and Sherpa team, then embark on a gentle downhill trek along the Dudh Koshi river to Phakding.",
          elevationMeters: 2610,
          distanceKm: 8,
          walkingHours: 4,
          accommodation: ACCOMMODATION_TYPE.TEAHOUSE,
          meals: ["Lunch", "Dinner"],
        },
        {
          dayNumber: 2,
          title: "Phakding to Namche Bazaar (3,440m) via Hillary Suspension Bridge",
          description:
            "Enter Sagarmatha National Park at Monjo. Cross high suspension bridges festooned with Tibetan prayer flags before tackling the steep ascent through pine forests to the lively Sherpa capital of Namche Bazaar.",
          elevationMeters: 3440,
          distanceKm: 11,
          walkingHours: 6,
          accommodation: ACCOMMODATION_TYPE.TEAHOUSE,
          meals: ["Breakfast", "Lunch", "Dinner"],
        },
        {
          dayNumber: 3,
          title: "Acclimatization Day 1: Hike to Everest View Hotel & Khumjung Village",
          description:
            "Climb high, sleep low. A rewarding morning hike up to the luxury Everest View Hotel (3,880m) yields our first panoramic glimpse of Everest, Lhotse, and Ama Dablam. Visit the Hillary School in Khumjung.",
          elevationMeters: 3880,
          distanceKm: 6,
          walkingHours: 4,
          accommodation: ACCOMMODATION_TYPE.TEAHOUSE,
          meals: ["Breakfast", "Lunch", "Dinner"],
        },
        {
          dayNumber: 4,
          title: "Namche Bazaar to Tengboche Monastery (3,860m)",
          description:
            "Traverse along a high contour trail overlooking the Dudh Koshi gorge before descending to Phunki Tenga for lunch. Climb through rhododendron forests to Tengboche, the spiritual epicenter of the Khumbu.",
          elevationMeters: 3860,
          distanceKm: 10,
          walkingHours: 5,
          accommodation: ACCOMMODATION_TYPE.TEAHOUSE,
          meals: ["Breakfast", "Lunch", "Dinner"],
        },
        {
          dayNumber: 5,
          title: "Tengboche to Dingboche (4,410m)",
          description:
            "Descend through conifers to Deboche, cross the Imja Khola river, and pass mani stones to Pangboche. Notice the transition from forest to arid alpine scrub as we enter the high-altitude settlement of Dingboche.",
          elevationMeters: 4410,
          distanceKm: 11,
          walkingHours: 5.5,
          accommodation: ACCOMMODATION_TYPE.TEAHOUSE,
          meals: ["Breakfast", "Lunch", "Dinner"],
        },
        {
          dayNumber: 6,
          title: "Acclimatization Day 2: Nangkartshang Peak (5,083m) Excursion",
          description:
            "Ascend the steep ridge above Dingboche to Nangkartshang Peak. Outstanding views of Makalu (8,485m), Island Peak, and the towering sheer north face of Ama Dablam.",
          elevationMeters: 5083,
          distanceKm: 5,
          walkingHours: 4,
          accommodation: ACCOMMODATION_TYPE.TEAHOUSE,
          meals: ["Breakfast", "Lunch", "Dinner"],
        },
        {
          dayNumber: 7,
          title: "Dingboche to Lobuche (4,940m) via Thokla Pass Memorials",
          description:
            "Gentle uphill walk across the alpine plain of Dughla, followed by a steep climb up the Thokla terminal moraine. Pay respects at the poignant stone memorials dedicated to fallen Everest mountaineers.",
          elevationMeters: 4940,
          distanceKm: 9,
          walkingHours: 5,
          accommodation: ACCOMMODATION_TYPE.TEAHOUSE,
          meals: ["Breakfast", "Lunch", "Dinner"],
        },
        {
          dayNumber: 8,
          title: "Lobuche to Gorak Shep (5,164m) & Trek to Everest Base Camp (5,364m)",
          description:
            "A landmark day. Trek across glacial rubble to Gorak Shep, drop heavy gear, and continue along the lateral moraine of the Khumbu Glacier directly to Everest Base Camp. Celebrate at the prayer-flag rock.",
          elevationMeters: 5364,
          distanceKm: 13,
          walkingHours: 7.5,
          accommodation: ACCOMMODATION_TYPE.TEAHOUSE,
          meals: ["Breakfast", "Lunch", "Dinner"],
        },
        {
          dayNumber: 9,
          title: "Sunrise Summit of Kala Patthar (5,545m) & Descent to Pheriche (4,240m)",
          description:
            "Pre-dawn 4:00 AM ascent of Kala Patthar. Watch first dawn light strike the summit pyramid of Everest in a 360-degree Himalayan amphitheater. Descend to Gorak Shep for warm breakfast, then down to Pheriche.",
          elevationMeters: 5545,
          distanceKm: 14,
          walkingHours: 7,
          accommodation: ACCOMMODATION_TYPE.TEAHOUSE,
          meals: ["Breakfast", "Lunch", "Dinner"],
        },
        {
          dayNumber: 10,
          title: "Pheriche to Namche Bazaar (3,440m)",
          description:
            "Retrace our steps down the valley with noticeably thicker oxygen. Pass through Pangboche and Tengboche, descending to the warm welcoming teahouses and bakeries of Namche Bazaar.",
          elevationMeters: 3440,
          distanceKm: 15,
          walkingHours: 6,
          accommodation: ACCOMMODATION_TYPE.TEAHOUSE,
          meals: ["Breakfast", "Lunch", "Dinner"],
        },
        {
          dayNumber: 11,
          title: "Namche Bazaar to Lukla (2,860m)",
          description:
            "Our final trekking day. Descend the steep Namche hill, cross the Hillary bridge, and hike along the river banks back to Lukla for a farewell celebration with your Sherpa guides and porters.",
          elevationMeters: 2860,
          distanceKm: 18,
          walkingHours: 7,
          accommodation: ACCOMMODATION_TYPE.TEAHOUSE,
          meals: ["Breakfast", "Lunch", "Dinner"],
        },
        {
          dayNumber: 12,
          title: "Morning Flight from Lukla to Kathmandu",
          description:
            "Early morning scenic flight back to Kathmandu. Private transfer to your hotel. Afternoon free for relaxing, traditional Ayurvedic massage, or exploring Thamel.",
          elevationMeters: 1400,
          walkingHours: 0,
          accommodation: ACCOMMODATION_TYPE.HOTEL_LODGE,
          meals: ["Breakfast"],
        },
        {
          dayNumber: 13,
          title: "Contingency & Cultural Exploration Day in Kathmandu",
          description:
            "Buffer day in case of weather delays in Lukla. Guided morning excursion to UNESCO World Heritage Sites: Boudhanath Stupa and Pashupatinath Temple. Evening farewell celebration dinner.",
          elevationMeters: 1400,
          accommodation: ACCOMMODATION_TYPE.HOTEL_LODGE,
          meals: ["Breakfast", "Dinner"],
        },
        {
          dayNumber: 14,
          title: "Final Departure from Kathmandu",
          description:
            "Private vehicle transfer to Tribhuvan International Airport for your flight home. Tashi Delek and until your next Himalayan adventure!",
          elevationMeters: 1400,
          accommodation: ACCOMMODATION_TYPE.HOTEL_LODGE,
          meals: ["Breakfast"],
        },
      ],
      included: [
        "Round-trip domestic flights (Kathmandu - Lukla - Kathmandu) including airport transfers",
        "Sagarmatha National Park and Khumbu Pasang Lhamu permits",
        "All teahouse accommodations during the trek (twin-share)",
        "2 nights premium boutique hotel accommodation in Kathmandu on bed & breakfast basis",
        "All meals (Breakfast, Lunch, Dinner) during the 11 trekking days with hot tea/coffee",
        "Certified English-speaking senior Sherpa guide and dedicated porter support (2:1 ratio)",
        "Portable pulse oximeter for daily oxygen saturation and heart-rate monitoring",
        "Medical first-aid kit with emergency oxygen bottle",
        "Government taxes, environmental fees, and official VAT",
      ],
      excluded: [
        "International airfare to/from Nepal and Nepal tourist visa fees",
        "Travel and high-altitude emergency medical evacuation insurance (mandatory up to 6,000m)",
        "Personal trekking equipment (sleeping bag, down jacket - available for rental in Kathmandu)",
        "Hot showers, device charging, and Wi-Fi fees in mountain teahouses",
        "Personal bar bills, alcoholic beverages, bottled water, and tipping for guide/porters",
      ],
      faqs: [
        {
          question: "How physically fit do I need to be for Everest Base Camp?",
          answer:
            "You should be capable of walking 5 to 7 hours per day carrying a daypack (5-6kg) over rocky, uphill terrain. Regular cardiovascular training (running, stair climbing, hiking with weighted pack) 2-3 months prior is strongly recommended.",
        },
        {
          question: "What happens if I experience symptoms of altitude sickness?",
          answer:
            "Our guides are wilderness medical trained and carry pulse oximeters to check your SpO2 every morning and evening. In case of severe AMS, the golden rule is immediate descent. If required, we orchestrate prompt helicopter evacuation through your travel insurer.",
        },
      ],
      departures: [
        {
          startDate: "2026-10-05",
          endDate: "2026-10-18",
          totalSeats: 12,
          bookedSeats: 4,
          status: "guaranteed",
        },
        {
          startDate: "2026-10-20",
          endDate: "2026-11-02",
          totalSeats: 12,
          bookedSeats: 9,
          status: "filling_fast",
        },
        {
          startDate: "2026-11-10",
          endDate: "2026-11-23",
          totalSeats: 12,
          bookedSeats: 2,
          status: "guaranteed",
        },
      ],
      isFeatured: true,
      isPublished: true,
    },
    { upsert: true, returnDocument: "after" },
  );

  const annapurnaCircuit = await Tour.findOneAndUpdate(
    { slug: "annapurna-circuit-thorong-la-pass" },
    {
      title: "Annapurna Circuit & Thorong La Pass Crossing",
      slug: "annapurna-circuit-thorong-la-pass",
      countryId: nepal._id,
      destinationId: annapurnaRegion._id,
      activityType: ACTIVITY_TYPE.TREKKING,
      difficulty: TOUR_DIFFICULTY.STRENUOUS,
      durationDays: 16,
      maxAltitudeMeters: 5416,
      basePriceUsd: 1650,
      groupSizeMin: 2,
      groupSizeMax: 14,
      startingPoint: "Kathmandu (Scenic drive to Besisahar / Chame)",
      endingPoint: "Pokhara / Kathmandu",
      bestSeasons: ["October", "November", "March", "April"],
      coverImage:
        "https://images.unsplash.com/photo-1585409677983-0f6c41ca0c3b?q=80&w=1920&auto=format&fit=crop",
      galleryImages: [
        "https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1200&auto=format&fit=crop",
      ],
      overview:
        "Ranked among the premier long-distance alpine treks on Earth, the Annapurna Circuit traverses from lush subtropical river valleys to the windswept Tibetan plateau. Conquer the formidable Thorong La Pass (5,416m), pay homage at the ancient pilgrimage site of Muktinath, and descend through the world's deepest gorge (Kali Gandaki) to Pokhara.",
      highlights: [
        "Crossing the high mountain gateway of Thorong La Pass (5,416m)",
        "Acclimatization exploration in the Tibetan-influenced village of Manang",
        "Sacred Hindu and Buddhist shrine of Muktinath with eternal natural flame",
        "Dramatic landscape transition from lush alpine firs to high arid rain-shadow",
        "Poon Hill sunrise panorama over Annapurna I and Dhaulagiri",
        "Lakeside relaxation in tranquil Pokhara",
      ],
      itinerary: [
        {
          dayNumber: 1,
          title: "Drive from Kathmandu to Besisahar & Chame (2,670m)",
          description:
            "Scenic jeep drive along the Trishuli and Marshyangdi rivers into the district of Manang.",
          elevationMeters: 2670,
          accommodation: ACCOMMODATION_TYPE.TEAHOUSE,
          meals: ["Breakfast", "Lunch", "Dinner"],
        },
        {
          dayNumber: 2,
          title: "Chame to Upper Pisang (3,300m)",
          description:
            "Walk through fragrant pine forests beneath the towering curved cliff face of Paungda Danda.",
          elevationMeters: 3300,
          walkingHours: 5.5,
          accommodation: ACCOMMODATION_TYPE.TEAHOUSE,
          meals: ["Breakfast", "Lunch", "Dinner"],
        },
        {
          dayNumber: 3,
          title: "Upper Pisang to Manang (3,540m) via Ghyaru High Route",
          description:
            "Stunning high balcony trail offering jaw-dropping views of Annapurna II, III, and IV.",
          elevationMeters: 3540,
          walkingHours: 6,
          accommodation: ACCOMMODATION_TYPE.TEAHOUSE,
          meals: ["Breakfast", "Lunch", "Dinner"],
        },
        {
          dayNumber: 4,
          title: "Acclimatization Day in Manang: Gangapurna Glacial Lake & Chongkor Viewpoint",
          description:
            "Rest and acclimatize. Short hike to the glacial lake of Gangapurna and visit the Himalayan Rescue Association clinic.",
          elevationMeters: 3800,
          walkingHours: 3.5,
          accommodation: ACCOMMODATION_TYPE.TEAHOUSE,
          meals: ["Breakfast", "Lunch", "Dinner"],
        },
        {
          dayNumber: 5,
          title: "Manang to Yak Kharka (4,050m)",
          description: "Ascend gradually above the tree line through alpine juniper and scrub.",
          elevationMeters: 4050,
          walkingHours: 4.5,
          accommodation: ACCOMMODATION_TYPE.TEAHOUSE,
          meals: ["Breakfast", "Lunch", "Dinner"],
        },
        {
          dayNumber: 6,
          title: "Yak Kharka to Thorong High Camp (4,850m)",
          description:
            "Cross the suspension bridge over Jarsang Khola and climb to High Camp beneath the pass.",
          elevationMeters: 4850,
          walkingHours: 4.5,
          accommodation: ACCOMMODATION_TYPE.TEAHOUSE,
          meals: ["Breakfast", "Lunch", "Dinner"],
        },
        {
          dayNumber: 7,
          title: "Cross Thorong La Pass (5,416m) & Descend to Muktinath (3,760m)",
          description:
            "Epic 4:00 AM push over Thorong La Pass, greeted by thousands of fluttering prayer flags. 1,600m descent to Muktinath.",
          elevationMeters: 5416,
          walkingHours: 8,
          accommodation: ACCOMMODATION_TYPE.TEAHOUSE,
          meals: ["Breakfast", "Lunch", "Dinner"],
        },
        {
          dayNumber: 8,
          title: "Muktinath to Tatopani Hot Springs (1,190m)",
          description: "Scenic drive down through Kali Gandaki gorge to soak in thermal springs.",
          elevationMeters: 1190,
          accommodation: ACCOMMODATION_TYPE.TEAHOUSE,
          meals: ["Breakfast", "Lunch", "Dinner"],
        },
        {
          dayNumber: 9,
          title: "Tatopani to Ghorepani (2,860m)",
          description: "Ascend through rhododendron forests with views of Dhaulagiri.",
          elevationMeters: 2860,
          walkingHours: 6.5,
          accommodation: ACCOMMODATION_TYPE.TEAHOUSE,
          meals: ["Breakfast", "Lunch", "Dinner"],
        },
        {
          dayNumber: 10,
          title: "Poon Hill (3,210m) Sunrise Hike & Trek to Pokhara",
          description: "Iconic sunrise across 30 peaks. Hike to Nayapul and private drive to Pokhara.",
          elevationMeters: 3210,
          walkingHours: 5,
          accommodation: ACCOMMODATION_TYPE.HOTEL_LODGE,
          meals: ["Breakfast", "Lunch"],
        },
      ],
      included: [
        "ACAP and TIMS permits",
        "Private transportation (Kathmandu - Chame and Nayapul - Pokhara)",
        "All teahouse accommodation on twin-share basis",
        "3 meals per day during the trek",
        "Licensed senior trekking guide and porter support",
        "1 night hotel in Pokhara and 1 night in Kathmandu",
      ],
      excluded: [
        "Emergency medical evacuation insurance",
        "Personal expenses and drinks",
        "Tipping for trekking staff",
      ],
      isFeatured: true,
      isPublished: true,
    },
    { upsert: true, returnDocument: "after" },
  );

  const upperMustangTrek = await Tour.findOneAndUpdate(
    { slug: "upper-mustang-lo-manthang-kingdom" },
    {
      title: "Upper Mustang: The Walled Kingdom of Lo Manthang",
      slug: "upper-mustang-lo-manthang-kingdom",
      countryId: nepal._id,
      destinationId: upperMustang._id,
      activityType: ACTIVITY_TYPE.CULTURAL_TOUR,
      difficulty: TOUR_DIFFICULTY.MODERATE,
      durationDays: 12,
      maxAltitudeMeters: 3840,
      basePriceUsd: 2450,
      groupSizeMin: 2,
      groupSizeMax: 10,
      startingPoint: "Pokhara (Flight to Jomsom)",
      endingPoint: "Pokhara (Return flight from Jomsom)",
      bestSeasons: ["May", "June", "July", "August", "September", "October"],
      coverImage:
        "https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1920&auto=format&fit=crop",
      galleryImages: [
        "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1200&auto=format&fit=crop",
      ],
      overview:
        "A journey back in time to the 14th-century Buddhist Kingdom of Lo. Untouched by modern roads until recently, Upper Mustang showcases sheer ochre cliffs, troglodyte cave dwellings, mud-brick fortresses, and living Tibetan royal lineages.",
      highlights: [
        "Restricted Area entry with special government permit",
        "Explore the fortified city of Lo Manthang and meet the royal court",
        "Visit Chhoser cave complexes dating back over 2,500 years",
        "Trek in comfortable rain-shadow conditions during summer monsoon months",
      ],
      itinerary: [
        {
          dayNumber: 1,
          title: "Flight from Pokhara to Jomsom (2,720m) & Trek to Kagbeni (2,810m)",
          description: "Flight between Dhaulagiri and Annapurna into the windy valley of Kagbeni.",
          elevationMeters: 2810,
          walkingHours: 3.5,
          accommodation: ACCOMMODATION_TYPE.TEAHOUSE,
          meals: ["Lunch", "Dinner"],
        },
        {
          dayNumber: 2,
          title: "Kagbeni to Chele (3,050m) — Entering the Restricted Kingdom",
          description: "Pass the military checkpoint into Upper Mustang along the Kali Gandaki.",
          elevationMeters: 3050,
          walkingHours: 5.5,
          accommodation: ACCOMMODATION_TYPE.TEAHOUSE,
          meals: ["Breakfast", "Lunch", "Dinner"],
        },
        {
          dayNumber: 3,
          title: "Chele to Syangboche (3,800m) via Ramchung Cave",
          description: "Climb through steep canyons and visit the sacred meditation cave of Guru Rinpoche.",
          elevationMeters: 3800,
          walkingHours: 6,
          accommodation: ACCOMMODATION_TYPE.TEAHOUSE,
          meals: ["Breakfast", "Lunch", "Dinner"],
        },
        {
          dayNumber: 4,
          title: "Syangboche to Charang (3,560m)",
          description: "Cross Nyi La pass (4,010m) and descend past Nepal's longest red mani wall.",
          elevationMeters: 3560,
          walkingHours: 6,
          accommodation: ACCOMMODATION_TYPE.TEAHOUSE,
          meals: ["Breakfast", "Lunch", "Dinner"],
        },
        {
          dayNumber: 5,
          title: "Charang to the Walled Capital of Lo Manthang (3,840m)",
          description: "First breath-taking view of the whitewashed walled city of Lo Manthang.",
          elevationMeters: 3840,
          walkingHours: 4.5,
          accommodation: ACCOMMODATION_TYPE.TEAHOUSE,
          meals: ["Breakfast", "Lunch", "Dinner"],
        },
      ],
      included: [
        "$500 Restricted Area Permit (RAP) fee included",
        "Round-trip domestic flights (Pokhara - Jomsom - Pokhara)",
        "Certified Mustang heritage guide and luggage support",
        "All teahouse accommodations and 3 meals per day",
      ],
      excluded: ["Personal travel insurance", "Alcoholic drinks", "Tipping"],
      isFeatured: true,
      isPublished: true,
    },
    { upsert: true, returnDocument: "after" },
  );

  const drukPathBhutan = await Tour.findOneAndUpdate(
    { slug: "druk-path-tigers-nest-bhutan" },
    {
      title: "Druk Path Trek & The Wonders of Bhutan",
      slug: "druk-path-tigers-nest-bhutan",
      countryId: bhutan._id,
      destinationId: paroBhutan._id,
      activityType: ACTIVITY_TYPE.CULTURAL_TOUR,
      difficulty: TOUR_DIFFICULTY.EASY,
      durationDays: 8,
      maxAltitudeMeters: 3120,
      basePriceUsd: 3200,
      groupSizeMin: 2,
      groupSizeMax: 8,
      startingPoint: "Paro International Airport (Bhutan)",
      endingPoint: "Paro International Airport",
      bestSeasons: ["March", "April", "May", "September", "October", "November"],
      coverImage:
        "https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=1920&auto=format&fit=crop",
      galleryImages: [],
      overview:
        "Experience the unhurried magic of the Himalayan Kingdom of Bhutan. This 8-day private luxury immersion connects the valleys of Paro, Thimphu, and Punakha, culminating in the sacred clifftop pilgrimage to Taktsang Monastery (Tiger's Nest).",
      highlights: [
        "All-inclusive Sustainable Development Fee (SDF) and private visa included",
        "Hike to the cliff-hanging Tiger's Nest Monastery (3,120m)",
        "Tour the monumental Punakha Dzong at the meeting of the Mo and Pho rivers",
        "Private certified Bhutanese guide and luxury vehicle transfers",
      ],
      itinerary: [
        {
          dayNumber: 1,
          title: "Arrival in Paro & Drive to Thimphu Capital",
          description: "Arrive at Paro. Meet your guide and scenic transfer to Thimphu.",
          elevationMeters: 2320,
          accommodation: ACCOMMODATION_TYPE.LUXURY_RESORT,
          meals: ["Lunch", "Dinner"],
        },
        {
          dayNumber: 2,
          title: "Thimphu Valley Cultural Tour & Buddha Dordenma",
          description: "Visit the massive bronze Buddha Dordenma and National Memorial Chorten.",
          elevationMeters: 2320,
          accommodation: ACCOMMODATION_TYPE.LUXURY_RESORT,
          meals: ["Breakfast", "Lunch", "Dinner"],
        },
        {
          dayNumber: 3,
          title: "Thimphu to Punakha over Dochula Pass (3,100m)",
          description: "Pass 108 Druk Wangyal Chortens with panoramic views of the high Bhutan Himalayas.",
          elevationMeters: 1300,
          accommodation: ACCOMMODATION_TYPE.HOTEL_LODGE,
          meals: ["Breakfast", "Lunch", "Dinner"],
        },
        {
          dayNumber: 4,
          title: "Pilgrimage to Paro Taktsang (Tiger's Nest)",
          description: "Memorable morning ascent through blue pine forests to the cliff-hanging monastery.",
          elevationMeters: 3120,
          accommodation: ACCOMMODATION_TYPE.LUXURY_RESORT,
          meals: ["Breakfast", "Lunch", "Dinner"],
        },
      ],
      included: [
        "Government Sustainable Development Fee (SDF) and visa processing",
        "All 4-star and luxury boutique hotel accommodations",
        "All meals, licensed Bhutanese guide, private vehicle, and driver",
      ],
      excluded: ["International flights into Paro", "Personal shopping", "Tips"],
      isFeatured: false,
      isPublished: true,
    },
    { upsert: true, returnDocument: "after" },
  );

  console.log(`✔ Tours seeded: EBC, Annapurna Circuit, Upper Mustang, Druk Path\n`);

  // ============================================================================
  // 4. BLOGS & TRAVEL GUIDES (WITH CROSS-REFERENCES)
  // ============================================================================
  console.log("📰 Seeding Editorial Guides & Journal Articles...");

  await Blog.findOneAndUpdate(
    { slug: "high-altitude-sickness-prevention-himalayas" },
    {
      title: "High Altitude Sickness: Prevention, Symptoms & The Acclimatization Golden Rule",
      slug: "high-altitude-sickness-prevention-himalayas",
      excerpt:
        "Understanding Acute Mountain Sickness (AMS), High Altitude Pulmonary Edema (HAPE), and how proper hydration, slow ascent pacing, and pulse oximetry keep you safe on the trail.",
      content: `
# Mastering High Altitude in the Himalayas

Trekking above 3,500 meters in the Nepal Himalayas is an extraordinary privilege, but it demands respect for physiology. At Everest Base Camp (5,364m), every breath takes in only **half the oxygen molecules** available at sea level.

---

## 1. The Acclimatization Golden Rule
The golden mountaineering principle is:
> **"Climb high, sleep low."**

Ascending during daytime hikes to a higher elevation stimulates your kidneys to produce erythropoietin (EPO), which commands your bone marrow to manufacture more oxygen-carrying red blood cells. Returning to a lower altitude to sleep gives your cardiovascular system time to adapt without prolonged hypoxia.

### Key Guidelines:
- Above 3,000m, do not increase your sleeping elevation by more than **300 to 500 meters per day**.
- Schedule an **acclimatization rest day every 3 to 4 days** (such as Namche Bazaar at 3,440m and Dingboche at 4,410m).
- Drink **4 to 5 liters of clean water daily**. Dehydration mimics and exacerbates AMS.

---

## 2. Recognizing the Symptoms
### Mild to Moderate AMS:
- Dull headache that worsens when bending over
- Loss of appetite or mild nausea
- Dizziness and fatigue
- Broken sleep and periodic breathing

### Medical Red Flags (Immediate Descent Required):
- **HAPE (High Altitude Pulmonary Edema)**: Persistent wet cough, pink frothy sputum, severe breathlessness while resting.
- **HACE (High Altitude Cerebral Edema)**: Loss of motor coordination (ataxia), confusion, slurred speech, hallucinations.

---

## 3. Preventative Medications: Diamox (Acetazolamide)
Diamox is a carbonic anhydrase inhibitor that mildly acidifies the blood, stimulating your brain's respiratory center to breathe deeper and faster, especially during sleep. Consult your travel doctor prior to departure.

*Always trek with licensed expedition leaders who perform daily pulse oximeter monitoring.*
      `,
      coverImage:
        "https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1920&auto=format&fit=crop",
      author: {
        name: "Pasang Nuru Sherpa",
        role: "Senior Expedition Leader & Wilderness Medical Specialist",
        avatarUrl:
          "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=300&auto=format&fit=crop",
      },
      category: BLOG_CATEGORY.TIPS_AND_SAFETY,
      tags: ["altitude", "safety", "everest", "health", "preparation"],
      readingTimeMinutes: 7,
      relatedCountryId: nepal._id,
      relatedDestinationId: everestRegion._id,
      relatedTourIds: [ebcTrek._id],
      isFeatured: true,
      isPublished: true,
      publishedAt: new Date(),
    },
    { upsert: true, returnDocument: "after" },
  );

  await Blog.findOneAndUpdate(
    { slug: "complete-teahouse-packing-list-nepal" },
    {
      title: "The Ultimate Himalayan Packing List: What to Bring vs. What to Rent",
      slug: "complete-teahouse-packing-list-nepal",
      excerpt:
        "From four-season down jackets and merino wool base layers to water purification tablets, here is the complete gear checklist for Himalayan teahouse trekking.",
      content: `
# The Definitive Gear Guide for Nepal Trekking

The secret to packing for a multi-week Himalayan trek is the **layering system**. On a single day in April or October, you may hike in a lightweight T-shirt under blazing midday mountain sun, and by 7:00 PM huddle around a yak-dung stove in -10°C temperatures.

---

## 1. The Core 3-Layer System
1. **Base Layer**: 100% Merino wool (2 long-sleeve tops, 2 bottoms). Merino resists odors naturally over weeks on the trail.
2. **Mid Layer**: 200-weight fleece jacket or breathable Polartec grid pullover.
3. **Outer Insulation**: 800-fill down jacket with hood (essential for evenings above 4,000m).
4. **Hardshell Weather Armor**: GORE-TEX waterproof/windproof hooded jacket and pants.

---

## 2. Footwear & Feet Protection
- **Sturdy Trekking Boots**: High-ankle support, waterproof membrane, and well broken-in before arriving in Nepal!
- **Camp Shoes**: Lightweight down booties or slip-on sandals for relaxing in teahouses.
- **Socks**: 4 pairs of medium-to-heavy merino wool trekking socks and 2 lightweight liner socks.

---

## 3. What to Buy or Rent in Kathmandu (Thamel)
Don't spend $800 on gear you may only use once. In Kathmandu's Thamel district, you can rent:
- **-20°C Expedition Down Sleeping Bags**: ~$1.50 to $2.00 per day.
- **Heavyweight 800-fill Down Parkas**: ~$1.50 per day.
- **Trekking Poles**: ~$10 to purchase.
      `,
      coverImage:
        "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1920&auto=format&fit=crop",
      author: {
        name: "Arun Thapa",
        role: "Head of Operations & Logistics, Nepal Odyssey",
        avatarUrl:
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=300&auto=format&fit=crop",
      },
      category: BLOG_CATEGORY.GEAR_AND_PREP,
      tags: ["gear", "packing", "nepal", "clothing", "preparation"],
      readingTimeMinutes: 6,
      relatedCountryId: nepal._id,
      relatedTourIds: [ebcTrek._id, annapurnaCircuit._id],
      isFeatured: true,
      isPublished: true,
      publishedAt: new Date(),
    },
    { upsert: true, returnDocument: "after" },
  );

  await Blog.findOneAndUpdate(
    { slug: "best-seasons-nepal-spring-vs-autumn" },
    {
      title: "When to Visit Nepal: Spring Wildflowers vs. Crisp Autumn Skies",
      slug: "best-seasons-nepal-spring-vs-autumn",
      excerpt:
        "A deep dive comparing October-November post-monsoon visibility with March-April rhododendron blooms, temperature profiles, and trail conditions.",
      content: `
# Spring vs. Autumn in the Himalayas

Nepal has two distinct high trekking seasons, each offering a fundamentally unique sensory experience.

---

## Autumn (Late September to Early December): The High-Visibility Season
- **Atmosphere**: Post-monsoon winds blow away all dust and haze, leaving **sapphire blue skies and crisp, razor-sharp mountain vistas**.
- **Trail Conditions**: Dry paths, stable weather, and reliable domestic flights into Lukla and Jomsom.
- **Temperatures**: Warm sunny days (15°C to 18°C), crisp freezing nights at higher altitudes.
- **Festivals**: Dashain and Tihar, Nepal's most vibrant national celebrations.

---

## Spring (March to May): The Season of Rhododendrons & Climbing Expeditions
- **Atmosphere**: Wild rhododendron forests erupt in crimson, pink, and white across the mid-hills (Ghorepani, Langtang, and Tengboche).
- **Temperatures**: Warmer overall; pleasant nights compared to autumn.
- **Everest Action**: Everest Base Camp transforms into a vibrant tent city with hundreds of international mountaineers aiming for the summit in mid-May.
      `,
      coverImage:
        "https://images.unsplash.com/photo-1585409677983-0f6c41ca0c3b?q=80&w=1920&auto=format&fit=crop",
      author: {
        name: "Pasang Nuru Sherpa",
        role: "Senior Expedition Leader",
        avatarUrl:
          "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=300&auto=format&fit=crop",
      },
      category: BLOG_CATEGORY.TRAVEL_GUIDE,
      tags: ["weather", "seasons", "planning", "everest", "annapurna"],
      readingTimeMinutes: 5,
      relatedCountryId: nepal._id,
      relatedTourIds: [ebcTrek._id, annapurnaCircuit._id, upperMustangTrek._id],
      isFeatured: false,
      isPublished: true,
      publishedAt: new Date(),
    },
    { upsert: true, returnDocument: "after" },
  );

  console.log(`✔ Travel Blogs & Guides seeded successfully.\n`);

  // ============================================================================
  // 5. SAMPLE BOOKINGS & INQUIRIES
  // ============================================================================
  console.log("📑 Seeding Sample Bookings & Customer Inquiries...");

  await Booking.findOneAndUpdate(
    { bookingReference: "NO-2026-EBC01" },
    {
      bookingReference: "NO-2026-EBC01",
      tourId: ebcTrek._id,
      startDate: "2026-10-05",
      endDate: "2026-10-18",
      travelersCount: 2,
      leadTraveler: {
        fullName: "Marcus Sterling",
        email: "marcus.sterling@example.co.uk",
        phone: "+44 7700 900123",
        nationality: "British",
        passportNumber: "GB98234120",
        dietaryRequirements: "Vegetarian",
      },
      additionalTravelers: [
        {
          fullName: "Emma Sterling",
          email: "emma.sterling@example.co.uk",
          nationality: "British",
          passportNumber: "GB98234121",
        },
      ],
      totalAmountUsd: 3700,
      depositAmountUsd: 740,
      bookingStatus: BOOKING_STATUS.CONFIRMED,
      paymentStatus: PAYMENT_STATUS.DEPOSIT_PAID,
      specialRequests: "Celebrating our 10th anniversary. Private room at Namche and Dingboche if available.",
    },
    { upsert: true, returnDocument: "after" },
  );

  await Inquiry.findOneAndUpdate(
    { email: "claire.dupont@example.fr" },
    {
      fullName: "Claire Dupont",
      email: "claire.dupont@example.fr",
      phone: "+33 6 12 34 56 78",
      country: "France",
      tourId: upperMustangTrek._id,
      activityType: "cultural_tour",
      estimatedDates: "August 2026",
      durationDays: 14,
      travelersCount: 4,
      budgetTier: INQUIRY_BUDGET_TIER.LUXURY,
      message:
        "Bonjour, we are a family of four interested in exploring Upper Mustang in August. We understand it is in the rain shadow. We would like private luxury jeep transport where possible and senior Sherpa guidance.",
      status: INQUIRY_STATUS.NEW,
    },
    { upsert: true, returnDocument: "after" },
  );

  console.log("✔ Sample Bookings and Inquiries seeded.\n");

  // ============================================================================
  // SUMMARY REPORT
  // ============================================================================
  const [countriesCount, destCount, toursCount, blogsCount, bookingsCount, inquiriesCount] =
    await Promise.all([
      Country.countDocuments(),
      Destination.countDocuments(),
      Tour.countDocuments(),
      Blog.countDocuments(),
      Booking.countDocuments(),
      Inquiry.countDocuments(),
    ]);

  console.log("\x1b[32m%s\x1b[0m", "==================================================");
  console.log("\x1b[32m%s\x1b[0m", "✔ NEPAL ODYSSEY SEEDING COMPLETE!");
  console.log("\x1b[32m%s\x1b[0m", "==================================================");
  console.log(`  Countries:     ${countriesCount}`);
  console.log(`  Destinations:  ${destCount}`);
  console.log(`  Tours:         ${toursCount}`);
  console.log(`  Blog Guides:   ${blogsCount}`);
  console.log(`  Bookings:      ${bookingsCount}`);
  console.log(`  Inquiries:     ${inquiriesCount}`);
  console.log("--------------------------------------------------\n");

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error("\x1b[31m%s\x1b[0m", "\n❌ Seeding Failed:", err);
  mongoose.disconnect().finally(() => process.exit(1));
});
