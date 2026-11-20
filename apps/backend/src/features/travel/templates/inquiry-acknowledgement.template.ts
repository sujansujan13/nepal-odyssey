import { escapeHtml } from "./escape-html.js";
import type { EmailTemplate } from "./booking-confirmation.template.js";

export interface InquiryAcknowledgementEmailInput {
  fullName: string;
  email: string;
  phone?: string;
  country?: string;
  activityType?: string;
  budgetTier?: string;
  travelersCount?: number;
  durationDays?: number;
  estimatedDates?: string;
  message?: string;
  frontendUrl: string;
}

export function inquiryAcknowledgementTemplate(
  input: InquiryAcknowledgementEmailInput,
): EmailTemplate {
  const safeName = escapeHtml(input.fullName);
  const rawActivity = input.activityType || "Custom Journey";
  const safeActivity = escapeHtml(rawActivity.replace("_", " "));
  const safeTier = input.budgetTier ? escapeHtml(input.budgetTier) : "Comfort";
  const safeDates = input.estimatedDates ? escapeHtml(input.estimatedDates) : "Flexible";
  const safeJournalUrl = `${input.frontendUrl}/blog`;

  const subject = "We received your Himalayan Expedition Inquiry — Nepal Odyssey";

  const text = [
    `Namaste ${input.fullName},`,
    "",
    `Thank you for contacting Nepal Odyssey regarding a custom Himalayan journey.`,
    "",
    `YOUR INQUIRY DETAILS:`,
    `----------------------------------------------------`,
    `Travel Style:     ${rawActivity.replace("_", " ")}`,
    `Tier:             ${safeTier}`,
    `Party Size:       ${input.travelersCount || 2} Traveler(s)`,
    `Target Duration:  ${input.durationDays || 14} Days`,
    `Estimated Dates:  ${input.estimatedDates || "Flexible"}`,
    `----------------------------------------------------`,
    "",
    `WHAT TO EXPECT NEXT:`,
    `Our senior route architect and wilderness planners are currently examining season trends, acclimatization requirements, and logistics windows.`,
    `We will craft a tailored day-by-day expedition outline and reach out within 24 business hours.`,
    "",
    `In the meantime, feel free to explore our field journal for high-altitude insights:`,
    safeJournalUrl,
    "",
    `Warm regards,`,
    `The Nepal Odyssey Planning Team`,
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
            <!-- Header -->
            <tr>
              <td style="background-color:#0f0f12; padding:32px; border-bottom:1px solid #27272a; text-align:center;">
                <div style="font-family:Georgia,serif; font-size:22px; font-weight:bold; letter-spacing:3px; color:#f59e0b; text-transform:uppercase;">
                  NEPAL ODYSSEY
                </div>
                <div style="font-size:11px; letter-spacing:1.5px; color:#a1a1aa; text-transform:uppercase; margin-top:4px;">
                  Bespoke Himalayan Expedition Planning
                </div>
              </td>
            </tr>

            <!-- Body -->
            <tr>
              <td style="padding:36px 32px;">
                <h1 style="font-family:Georgia,serif; font-size:24px; color:#ffffff; margin:0 0 16px;">
                  Namaste, ${safeName}
                </h1>

                <p style="font-size:14px; line-height:1.6; color:#d4d4d8; margin:0 0 24px;">
                  Thank you for inviting us to curate your upcoming Himalayan journey. We have logged your bespoke preferences and our senior route planners in Kathmandu are reviewing terrain and weather suitability.
                </p>

                <div style="background-color:#27272a; border:1px solid #3f3f46; border-radius:12px; padding:20px; margin-bottom:28px;">
                  <div style="font-size:11px; color:#f59e0b; text-transform:uppercase; font-weight:bold; letter-spacing:1px; margin-bottom:12px;">
                    Inquiry Summary
                  </div>
                  <table style="width:100%; font-size:13px; color:#e4e4e7; line-height:1.8;">
                    <tr><td style="color:#a1a1aa; width:40%;">Desired Travel Style:</td><td style="text-transform:capitalize; font-weight:bold; color:#ffffff;">${safeActivity}</td></tr>
                    <tr><td style="color:#a1a1aa;">Estimated Duration:</td><td>${input.durationDays || 14} Days</td></tr>
                    <tr><td style="color:#a1a1aa;">Party Size:</td><td>${input.travelersCount || 2} Traveler(s)</td></tr>
                    <tr><td style="color:#a1a1aa;">Preferred Window:</td><td>${safeDates}</td></tr>
                    <tr><td style="color:#a1a1aa;">Comfort Standard:</td><td style="text-transform:capitalize;">${safeTier}</td></tr>
                  </table>
                </div>

                <div style="border-left:3px solid #f59e0b; background-color:#1c1917; padding:16px 20px; border-radius:0 8px 8px 0; margin-bottom:28px;">
                  <p style="font-size:13px; line-height:1.6; color:#d6d3d1; margin:0;">
                    <strong>Next Step:</strong> Within 24 business hours, our expedition architect will reach out with initial route proposals, acclimatization pacing, and private lodge options.
                  </p>
                </div>

                <div style="text-align:center; margin:32px 0 16px;">
                  <a href="${safeJournalUrl}" style="display:inline-block; background-color:#27272a; border:1px solid #f59e0b; color:#f59e0b; font-size:13px; font-weight:bold; text-decoration:none; padding:12px 28px; border-radius:8px;">
                    Read Our Himalayan Field Journal &rarr;
                  </a>
                </div>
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
