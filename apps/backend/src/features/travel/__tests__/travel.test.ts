import { describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { bookingService } from "../services/booking.service.js";
import { countryService } from "../services/country.service.js";
import { destinationService } from "../services/destination.service.js";
import { tourService } from "../services/tour.service.js";
import { inquiryService } from "../services/inquiry.service.js";
import { Tour } from "../models/tour.model.js";
import { Country } from "../models/country.model.js";
import { Destination } from "../models/destination.model.js";
import { Booking } from "../models/booking.model.js";
import { Inquiry } from "../models/inquiry.model.js";
import app from "../../../app.js";

describe("Travel Domain Services & Invariants Suite", () => {
  it("Booking Service: should correctly compute total and 20% deposit and generate formatted reference", async () => {
    const mockTourId = new mongoose.Types.ObjectId().toString();
    const originalTourFindById = Tour.findById;
    const originalBookingCreate = Booking.create;

    (Tour as any).findById = () =>
      Promise.resolve({
        id: mockTourId,
        _id: new mongoose.Types.ObjectId(mockTourId),
        title: "Everest Base Camp Trek",
        isPublished: true,
        basePriceUsd: 1500,
        departures: [],
      });

    let createdBookingData: any = null;
    (Booking as any).create = (data: any) => {
      createdBookingData = data;
      return Promise.resolve({
        ...data,
        id: new mongoose.Types.ObjectId().toString(),
      });
    };

    try {
      const booking = await bookingService.createBooking({
        tourId: mockTourId,
        startDate: "2026-10-01",
        endDate: "2026-10-14",
        travelersCount: 2,
        leadTraveler: {
          fullName: "John Doe",
          email: "john@example.com",
          nationality: "British",
        },
      });

      assert.ok(createdBookingData);
      assert.equal(createdBookingData.totalAmountUsd, 3000); // 1500 * 2
      assert.equal(createdBookingData.depositAmountUsd, 600); // 20% of 3000
      assert.match(createdBookingData.bookingReference, /^NO-\d{4}-[A-Z0-9]{6}$/);
      assert.equal(createdBookingData.bookingStatus, "pending");
      assert.equal(createdBookingData.paymentStatus, "unpaid");
    } finally {
      Tour.findById = originalTourFindById;
      Booking.create = originalBookingCreate;
    }
  });

  it("Country Service: should reject creating duplicate country slug or code", async () => {
    const originalFindOne = Country.findOne;
    (Country as any).findOne = () => Promise.resolve({ id: "existing-id" });

    try {
      await assert.rejects(
        () =>
          countryService.createCountry({
            name: "Nepal",
            slug: "nepal",
            code: "NPL",
            tagline: "The Roof of the World",
            overview: "A landlocked country in South Asia with the highest mountains on Earth.",
            heroImage: "https://example.com/nepal.jpg",
            bestTimeToVisit: "Oct - Dec, Mar - May",
            visaInfo: "On-arrival visa available at TIA Kathmandu",
            currency: "NPR",
            languages: ["Nepali", "English"],
            isActive: true,
            order: 1,
          }),
        {
          name: "ApiError",
          statusCode: 409,
          message: "A country with this slug or code already exists",
        },
      );
    } finally {
      Country.findOne = originalFindOne;
    }
  });

  it("Destination Service: should reject creating destination when referenced country does not exist", async () => {
    const originalCountryFindById = Country.findById;
    (Country as any).findById = () => Promise.resolve(null);

    try {
      await assert.rejects(
        () =>
          destinationService.createDestination({
            countryId: new mongoose.Types.ObjectId().toString(),
            name: "Everest Region",
            url: "/destinations/everest-region",
            slug: "everest-region",
            heroImage: "https://example.com/everest.jpg",
            description: "The legendary home of Mt. Everest and the Sherpa culture.",
            bestSeasons: ["Autumn", "Spring"],
            highlights: ["Namche Bazaar", "Kala Patthar"],
            permitsRequired: ["Sagarmatha National Park Permit"],
            isFeatured: true,
            order: 1,
          }),
        {
          name: "ApiError",
          statusCode: 404,
          message: "Referenced country does not exist",
        },
      );
    } finally {
      Country.findById = originalCountryFindById;
    }
  });

  it("Inquiry Service: should save inquiry and set status to new by default", async () => {
    const originalInquiryCreate = Inquiry.create;

    let savedData: any = null;
    (Inquiry as any).create = (data: any) => {
      savedData = data;
      return Promise.resolve({ ...data, id: "mock-inquiry-id" });
    };

    try {
      await inquiryService.createInquiry({
        fullName: "Sarah Connor",
        email: "sarah@example.com",
        message: "Interested in private Annapurna Circuit trek with helicopter return.",
        budgetTier: "luxury",
      });

      assert.ok(savedData);
      assert.equal(savedData.fullName, "Sarah Connor");
      assert.equal(savedData.email, "sarah@example.com");
      assert.equal(savedData.budgetTier, "luxury");
    } finally {
      Inquiry.create = originalInquiryCreate;
    }
  });

  it("HTTP Route Defense: unauthenticated POST to /api/tours is rejected with 401", async () => {
    const server = app.listen(0);
    const address = server.address() as any;
    const port = address.port;

    try {
      const res = await fetch(`http://127.0.0.1:${port}/api/tours`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Unauthenticated Tour" }),
      });

      assert.equal(res.status, 401);
      const data = (await res.json()) as { success: boolean; message: string };
      assert.equal(data.success, false);
      assert.equal(data.message, "Authentication required");
    } finally {
      server.close();
    }
  });

  it("HTTP Route Defense: unauthenticated GET to /api/bookings is rejected with 401", async () => {
    const server = app.listen(0);
    const address = server.address() as any;
    const port = address.port;

    try {
      const res = await fetch(`http://127.0.0.1:${port}/api/bookings`);
      assert.equal(res.status, 401);
      const data = (await res.json()) as { success: boolean; message: string };
      assert.equal(data.success, false);
      assert.equal(data.message, "Authentication required");
    } finally {
      server.close();
    }
  });
});
