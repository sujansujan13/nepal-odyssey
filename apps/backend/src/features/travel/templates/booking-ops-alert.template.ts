import { escapeHtml } from "./escape-html.js";
import type { BookingConfirmationEmailInput, EmailTemplate } from "./booking-confirmation.template.js";

export function bookingOpsAlertTemplate(
  input: BookingConfirmationEmailInput,
): EmailTemplate {
  const safeName = escapeHtml(input.leadTravelerName);
  const safeTourTitle = escapeHtml(input.tourTitle);
  const safeRef = escapeHtml(input.bookingReference);
  const safeStartDate = escapeHtml(input.startDate);
  const safeEndDate = escapeHtml(input.endDate);
  const safeNationality = escapeHtml(input.leadTravelerNationality);
  const safePhone = input.leadTravelerPhone ? escapeHtml(input.leadTravelerPhone) : "N/A";
  const safeEmail = escapeHtml(input.leadTravelerEmail);
  const safeRequests = input.specialRequests ? escapeHtml(input.specialRequests) : "None";

  const subject = `[NEW BOOKING] ${input.tourTitle} - Ref: ${input.bookingReference} ($${input.totalAmountUsd.toLocaleString()})`;

  const text = [
    `NEW EXPEDITION BOOKING RECEIVED:`,
    `----------------------------------------------------`,
    `Reference:     ${input.bookingReference}`,
    `Expedition:    ${input.tourTitle}`,
    `Dates:         ${input.startDate} to ${input.endDate}`,
    `Party Size:    ${input.travelersCount} Traveler(s)`,
    `Total Value:   $${input.totalAmountUsd.toLocaleString()} USD`,
    `Deposit:       $${input.depositAmountUsd.toLocaleString()} USD`,
    `Lead Traveler: ${input.leadTravelerName} (${input.leadTravelerNationality})`,
    `Email:         ${input.leadTravelerEmail}`,
    `Phone:         ${input.leadTravelerPhone || "N/A"}`,
    `Notes:         ${input.specialRequests || "None"}`,
    `----------------------------------------------------`,
    `Please log in to the admin console to verify permit windows and assign a lead guide.`,
  ].join("\n");

  const html = `
<!doctype html>
<html lang="en">
  <body style="font-family:Arial,sans-serif; background-color:#f4f4f5; padding:24px; color:#18181b;">
    <div style="max-width:600px; margin:0 auto; background:#ffffff; border-radius:12px; border:1px solid #e4e4e7; padding:28px;">
      <div style="background:#f59e0b; color:#09090b; padding:6px 12px; border-radius:6px; font-weight:bold; font-size:12px; display:inline-block; margin-bottom:16px;">
        NEW BOOKING RECEIVED
      </div>
      <h2 style="margin:0 0 12px; color:#09090b;">${safeTourTitle}</h2>
      <div style="font-family:monospace; font-size:16px; font-weight:bold; color:#d97706; margin-bottom:20px;">
        Ref: ${safeRef}
      </div>
      <table style="width:100%; font-size:14px; line-height:1.8; border-collapse:collapse;">
        <tr><td style="color:#71717a; width:35%;">Dates:</td><td><strong>${safeStartDate} to ${safeEndDate}</strong></td></tr>
        <tr><td style="color:#71717a;">Party Size:</td><td>${input.travelersCount} Traveler(s)</td></tr>
        <tr><td style="color:#71717a;">Total Value:</td><td><strong>$${input.totalAmountUsd.toLocaleString()} USD</strong></td></tr>
        <tr><td style="color:#71717a;">20% Deposit:</td><td>$${input.depositAmountUsd.toLocaleString()} USD</td></tr>
        <tr><td style="color:#71717a;">Lead Traveler:</td><td><strong>${safeName}</strong> (${safeNationality})</td></tr>
        <tr><td style="color:#71717a;">Email:</td><td><a href="mailto:${safeEmail}">${safeEmail}</a></td></tr>
        <tr><td style="color:#71717a;">Phone:</td><td>${safePhone}</td></tr>
        <tr><td style="color:#71717a;">Special Requests:</td><td>${safeRequests}</td></tr>
      </table>
    </div>
  </body>
</html>
  `.trim();

  return { subject, text, html };
}
