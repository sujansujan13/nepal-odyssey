import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { bookingConfirmationTemplate } from "../templates/booking-confirmation.template.js";
import { bookingOpsAlertTemplate } from "../templates/booking-ops-alert.template.js";
import { inquiryAcknowledgementTemplate } from "../templates/inquiry-acknowledgement.template.js";
import { inquiryOpsAlertTemplate } from "../templates/inquiry-ops-alert.template.js";
import { escapeHtml } from "../templates/escape-html.js";

describe("Travel Email Templates Suite", () => {
  it("escapeHtml utility should correctly escape dangerous HTML characters", () => {
    const dangerous = `<script>alert("xss & evil")</script>'test'`;
    const escaped = escapeHtml(dangerous);
    assert.equal(
      escaped,
      `&lt;script&gt;alert(&quot;xss &amp; evil&quot;)&lt;/script&gt;&#39;test&#39;`,
    );
  });

  it("bookingConfirmationTemplate: renders valid subject, text and HTML with booking parameters", () => {
    const template = bookingConfirmationTemplate({
      leadTravelerName: "Marcus Sterling",
      leadTravelerEmail: "marcus@example.com",
      leadTravelerPhone: "+44 7700 900077",
      leadTravelerNationality: "British",
      tourTitle: "Everest High Passes & Base Camp",
      bookingReference: "NO-2026-TEST99",
      startDate: "2026-10-01",
      endDate: "2026-10-18",
      travelersCount: 2,
      totalAmountUsd: 5800,
      depositAmountUsd: 1160,
      specialRequests: "Vegetarian meals required",
      frontendUrl: "https://nepalodyssey.com",
    });

    assert.ok(template.subject.includes("NO-2026-TEST99"));
    assert.ok(template.subject.includes("Everest High Passes"));
    assert.ok(template.text.includes("Marcus Sterling"));
    assert.ok(template.text.includes("https://nepalodyssey.com/bookings/NO-2026-TEST99"));
    assert.ok(template.text.includes("$5,800 USD"));
    assert.ok(template.text.includes("$1,160 USD"));

    assert.ok(template.html.includes("<!doctype html>"));
    assert.ok(template.html.includes("NO-2026-TEST99"));
    assert.ok(template.html.includes("Vegetarian meals required"));
    assert.ok(template.html.includes("https://nepalodyssey.com/bookings/NO-2026-TEST99"));
  });

  it("bookingOpsAlertTemplate: generates internal notification with all guest metrics", () => {
    const alert = bookingOpsAlertTemplate({
      leadTravelerName: "Elena Rostova",
      leadTravelerEmail: "elena@example.com",
      leadTravelerPhone: "+33 612345678",
      leadTravelerNationality: "French",
      tourTitle: "Annapurna Circuit & Sanctuary",
      bookingReference: "NO-2026-ALERT01",
      startDate: "2026-11-05",
      endDate: "2026-11-21",
      travelersCount: 3,
      totalAmountUsd: 7200,
      depositAmountUsd: 1440,
      frontendUrl: "https://nepalodyssey.com",
    });

    assert.ok(alert.subject.includes("[NEW BOOKING]"));
    assert.ok(alert.subject.includes("NO-2026-ALERT01"));
    assert.ok(alert.text.includes("Elena Rostova"));
    assert.ok(alert.text.includes("+33 612345678"));
    assert.ok(alert.html.includes("Annapurna Circuit &amp; Sanctuary"));
  });

  it("inquiryAcknowledgementTemplate: creates gracious confirmation and links to journal", () => {
    const ack = inquiryAcknowledgementTemplate({
      fullName: "David Chen",
      email: "david@example.com",
      activityType: "peak_climbing",
      budgetTier: "luxury",
      travelersCount: 4,
      durationDays: 21,
      estimatedDates: "Spring 2027",
      frontendUrl: "https://nepalodyssey.com",
    });

    assert.ok(ack.subject.includes("We received your Himalayan Expedition Inquiry"));
    assert.ok(ack.text.includes("peak climbing"));
    assert.ok(ack.text.includes("https://nepalodyssey.com/blog"));
    assert.ok(ack.html.includes("David Chen"));
  });

  it("inquiryOpsAlertTemplate: summarizes custom lead details", () => {
    const lead = inquiryOpsAlertTemplate({
      fullName: "Sophia Alvarez",
      email: "sophia@example.com",
      activityType: "cultural_tour",
      budgetTier: "comfort",
      country: "Bhutan",
      message: "Focus on Buddhist dzongs and textile weaving workshops",
      frontendUrl: "https://nepalodyssey.com",
    });

    assert.ok(lead.subject.includes("[NEW INQUIRY]"));
    assert.ok(lead.subject.includes("Sophia Alvarez"));
    assert.ok(lead.text.includes("Bhutan"));
    assert.ok(lead.text.includes("textile weaving"));
  });
});
