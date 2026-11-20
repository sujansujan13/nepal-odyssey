import { escapeHtml } from "./escape-html.js";

export interface BookingConfirmationEmailInput {
  leadTravelerName: string;
  leadTravelerEmail: string;
  leadTravelerPhone?: string;
  leadTravelerNationality: string;
  tourTitle: string;
  bookingReference: string;
  startDate: string;
  endDate: string;
  travelersCount: number;
  totalAmountUsd: number;
  depositAmountUsd: number;
  specialRequests?: string;
  frontendUrl: string;
}

export interface EmailTemplate {
  subject: string;
  text: string;
  html: string;
}

export function bookingConfirmationTemplate(
  input: BookingConfirmationEmailInput,
): EmailTemplate {
  const safeName = escapeHtml(input.leadTravelerName);
  const safeTourTitle = escapeHtml(input.tourTitle);
  const safeRef = escapeHtml(input.bookingReference);
  const safeStartDate = escapeHtml(input.startDate);
  const safeEndDate = escapeHtml(input.endDate);
  const safeNationality = escapeHtml(input.leadTravelerNationality);
  const safeRequests = input.specialRequests ? escapeHtml(input.specialRequests) : "None specified";
  const dossierUrl = `${input.frontendUrl}/bookings/${encodeURIComponent(input.bookingReference)}`;

  const subject = `Expedition Confirmed: ${input.tourTitle} (Ref: ${input.bookingReference})`;

  const text = [
    `Namaste ${input.leadTravelerName},`,
    "",
    `Thank you for entrusting Nepal Odyssey with your upcoming Himalayan expedition: ${input.tourTitle}.`,
    "",
    `BOOKING SUMMARY:`,
    `----------------------------------------------------`,
    `Reference Number: ${input.bookingReference}`,
    `Expedition:       ${input.tourTitle}`,
    `Dates:            ${input.startDate} to ${input.endDate}`,
    `Party Size:       ${input.travelersCount} Traveler(s)`,
    `Lead Traveler:    ${input.leadTravelerName} (${input.leadTravelerNationality})`,
    `Total Investment: $${input.totalAmountUsd.toLocaleString()} USD`,
    `Required Deposit: $${input.depositAmountUsd.toLocaleString()} USD (20% to lock departure)`,
    `Special Requests: ${input.specialRequests || "None specified"}`,
    `----------------------------------------------------`,
    "",
    `VIEW YOUR LIVE EXPEDITION DOSSIER:`,
    dossierUrl,
    "",
    `CRITICAL NEXT STEPS:`,
    `1. Our Senior Expedition Leader will review your details and contact you within 24 hours.`,
    `2. Please prepare your passport copy (valid for at least 6 months) and proof of high-altitude travel insurance.`,
    `3. You will receive an invitation to schedule an optional 1-on-1 acclimatization consultation.`,
    "",
    `If you have urgent questions, reply directly to this email or reach our operations dispatch at info@nepalodyssey.com.`,
    "",
    `Warm Himalayan regards,`,
    `The Nepal Odyssey Expedition Team`,
  ].join("\n");

  const html = `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${subject}</title>
  </head>
  <body style="margin:0; padding:0; background-color:#09090b; font-family:'Helvetica Neue',Helvetica,Arial,sans-serif; color:#f4f4f5;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#09090b; padding:40px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:620px; background-color:#18181b; border:1px solid #27272a; border-radius:16px; overflow:hidden;">
            <!-- Editorial Header -->
            <tr>
              <td style="background-color:#0f0f12; padding:32px 32px 24px; border-bottom:1px solid #27272a; text-align:center;">
                <div style="font-family:Georgia,serif; font-size:22px; font-weight:bold; letter-spacing:3px; color:#f59e0b; text-transform:uppercase;">
                  NEPAL ODYSSEY
                </div>
                <div style="font-size:11px; letter-spacing:1.5px; color:#a1a1aa; text-transform:uppercase; margin-top:4px;">
                  Himalayan Expeditions & Luxury Wilderness Travel
                </div>
              </td>
            </tr>

            <!-- Main Content Area -->
            <tr>
              <td style="padding:36px 32px;">
                <div style="display:inline-block; padding:4px 12px; background-color:rgba(245,158,11,0.15); border:1px solid rgba(245,158,11,0.3); border-radius:100px; color:#f59e0b; font-size:11px; font-weight:bold; letter-spacing:1px; text-transform:uppercase; margin-bottom:16px;">
                  Expedition Reservation Received
                </div>

                <h1 style="font-family:Georgia,serif; font-size:26px; line-height:1.25; color:#ffffff; margin:0 0 16px;">
                  Namaste, ${safeName}
                </h1>

                <p style="font-size:14px; line-height:1.6; color:#d4d4d8; margin:0 0 24px;">
                  We are delighted to confirm receipt of your reservation for <strong>${safeTourTitle}</strong>. Our mountain logistics team in Kathmandu and our Sherpa guides are preparing your detailed field dossier.
                </p>

                <!-- Reference Card -->
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#27272a; border:1px solid #3f3f46; border-radius:12px; padding:20px; margin-bottom:28px;">
                  <tr>
                    <td>
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                        <tr>
                          <td style="padding-bottom:12px; border-bottom:1px solid #3f3f46;">
                            <span style="font-size:11px; color:#a1a1aa; text-transform:uppercase; letter-spacing:1px; font-family:Courier,monospace;">Booking Reference</span>
                            <div style="font-size:20px; font-weight:bold; color:#f59e0b; font-family:Courier,monospace; letter-spacing:1px; margin-top:4px;">
                              ${safeRef}
                            </div>
                          </td>
                        </tr>
                        <tr>
                          <td style="padding-top:16px;">
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size:13px; color:#e4e4e7; line-height:1.8;">
                              <tr>
                                <td style="color:#a1a1aa; width:35%;">Expedition:</td>
                                <td style="font-weight:bold; color:#ffffff;">${safeTourTitle}</td>
                              </tr>
                              <tr>
                                <td style="color:#a1a1aa;">Departure Dates:</td>
                                <td>${safeStartDate} &rarr; ${safeEndDate}</td>
                              </tr>
                              <tr>
                                <td style="color:#a1a1aa;">Party Size:</td>
                                <td>${input.travelersCount} Traveler(s)</td>
                              </tr>
                              <tr>
                                <td style="color:#a1a1aa;">Total Investment:</td>
                                <td style="font-weight:bold; color:#ffffff;">$${input.totalAmountUsd.toLocaleString()} USD</td>
                              </tr>
                              <tr>
                                <td style="color:#a1a1aa;">20% Deposit Due:</td>
                                <td style="font-weight:bold; color:#f59e0b;">$${input.depositAmountUsd.toLocaleString()} USD</td>
                              </tr>
                              <tr>
                                <td style="color:#a1a1aa;">Special Notes:</td>
                                <td style="color:#d4d4d8;">${safeRequests}</td>
                              </tr>
                            </table>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>

                <!-- Action Button -->
                <div style="text-align:center; margin:32px 0 28px;">
                  <a href="${dossierUrl}" style="display:inline-block; background-color:#f59e0b; color:#09090b; font-size:14px; font-weight:bold; text-decoration:none; padding:14px 32px; border-radius:10px; letter-spacing:0.5px;">
                    View Live Expedition Dossier &rarr;
                  </a>
                </div>

                <!-- Guidance & Readiness -->
                <div style="background-color:#1c1917; border-left:3px solid #f59e0b; padding:16px 20px; border-radius:0 8px 8px 0; margin-bottom:28px;">
                  <div style="font-size:12px; font-weight:bold; color:#f59e0b; text-transform:uppercase; letter-spacing:1px; margin-bottom:6px;">
                    High-Altitude Expedition Protocols
                  </div>
                  <p style="font-size:12px; line-height:1.6; color:#d6d3d1; margin:0;">
                    Please ensure your comprehensive wilderness travel insurance includes emergency medical helicopter evacuation up to 6,000 meters. Our operations desk will verify your policy number before flight check-in.
                  </p>
                </div>

                <p style="font-size:13px; line-height:1.6; color:#a1a1aa; margin:0;">
                  If you have questions or wish to adjust your arrival dates in Kathmandu, reply directly to this dispatch or email us at <a href="mailto:info@nepalodyssey.com" style="color:#f59e0b; text-decoration:none;">info@nepalodyssey.com</a>.
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color:#0f0f12; padding:24px 32px; border-top:1px solid #27272a; text-align:center; font-size:11px; color:#71717a; line-height:1.6;">
                Nepal Odyssey Luxury Wilderness Expeditions &bull; Kathmandu, Nepal<br/>
                &copy; 2026 Nepal Odyssey. All rights reserved.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
  `.trim();

  return { subject, text, html };
}
