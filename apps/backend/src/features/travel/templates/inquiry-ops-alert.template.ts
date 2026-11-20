import { escapeHtml } from "./escape-html.js";
import type { InquiryAcknowledgementEmailInput } from "./inquiry-acknowledgement.template.js";
import type { EmailTemplate } from "./booking-confirmation.template.js";

export function inquiryOpsAlertTemplate(
  input: InquiryAcknowledgementEmailInput,
): EmailTemplate {
  const safeName = escapeHtml(input.fullName);
  const safeEmail = escapeHtml(input.email);
  const safePhone = input.phone ? escapeHtml(input.phone) : "N/A";
  const safeCountry = input.country ? escapeHtml(input.country) : "Not specified";
  const safeActivity = escapeHtml(input.activityType || "Custom Expedition");
  const safeTier = input.budgetTier ? escapeHtml(input.budgetTier) : "Comfort";
  const safeDates = input.estimatedDates ? escapeHtml(input.estimatedDates) : "Flexible";
  const safeMsg = input.message ? escapeHtml(input.message) : "No custom message provided";

  const subject = `[NEW INQUIRY] Tailor-Made Journey - ${input.fullName} (${safeActivity})`;

  const text = [
    `NEW BESPOKE TRIP INQUIRY:`,
    `----------------------------------------------------`,
    `Full Name:       ${input.fullName}`,
    `Email:           ${input.email}`,
    `Phone:           ${input.phone || "N/A"}`,
    `Target Region:   ${input.country || "Not specified"}`,
    `Travel Style:    ${input.activityType}`,
    `Tier:            ${safeTier}`,
    `Group Size:      ${input.travelersCount || 2} Traveler(s)`,
    `Duration:        ${input.durationDays || 14} Days`,
    `Target Dates:    ${input.estimatedDates || "Flexible"}`,
    `Custom Notes:    ${input.message || "None"}`,
    `----------------------------------------------------`,
  ].join("\n");

  const html = `
<!doctype html>
<html lang="en">
  <body style="font-family:Arial,sans-serif; background-color:#f4f4f5; padding:24px; color:#18181b;">
    <div style="max-width:600px; margin:0 auto; background:#ffffff; border-radius:12px; border:1px solid #e4e4e7; padding:28px;">
      <div style="background:#0284c7; color:#ffffff; padding:6px 12px; border-radius:6px; font-weight:bold; font-size:12px; display:inline-block; margin-bottom:16px;">
        NEW BESPOKE INQUIRY LEAD
      </div>
      <h2 style="margin:0 0 16px; color:#09090b;">${safeName}</h2>
      <table style="width:100%; font-size:14px; line-height:1.8; border-collapse:collapse;">
        <tr><td style="color:#71717a; width:35%;">Email:</td><td><a href="mailto:${safeEmail}">${safeEmail}</a></td></tr>
        <tr><td style="color:#71717a;">Phone:</td><td>${safePhone}</td></tr>
        <tr><td style="color:#71717a;">Travel Style:</td><td><strong>${safeActivity}</strong> (${safeTier})</td></tr>
        <tr><td style="color:#71717a;">Region/Country:</td><td>${safeCountry}</td></tr>
        <tr><td style="color:#71717a;">Group Size:</td><td>${input.travelersCount || 2} Traveler(s)</td></tr>
        <tr><td style="color:#71717a;">Duration:</td><td>${input.durationDays || 14} Days</td></tr>
        <tr><td style="color:#71717a;">Dates:</td><td>${safeDates}</td></tr>
        <tr><td style="color:#71717a;">Custom Notes:</td><td style="background:#f4f4f5; padding:8px; border-radius:6px;">${safeMsg}</td></tr>
      </table>
    </div>
  </body>
</html>
  `.trim();

  return { subject, text, html };
}
