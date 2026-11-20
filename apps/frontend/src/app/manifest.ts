import type { MetadataRoute } from "next";

/**
 * Web Application Manifest Generator (PWA / Mobile SEO)
 * Automatically serves /manifest.webmanifest from the Next.js App Router.
 *
 * [PROJECT-CUSTOMIZATION]:
 * 1. `name`: Full name of your application displayed on install prompts.
 * 2. `short_name`: Short name displayed on mobile home screens.
 * 3. `description`: Concise summary for PWA install dialogs.
 * 4. `theme_color` & `background_color`: Hex brand colors for the mobile browser address bar and splash screen.
 * 5. `icons`: Update icon assets with your custom logo formats (192x192, 512x512, SVG, etc.).
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    // [PROJECT-CUSTOMIZATION]: Full application name
    name: "Express Mongo Next Starter",
    // [PROJECT-CUSTOMIZATION]: Short title under the home screen icon
    short_name: "Starter",
    // [PROJECT-CUSTOMIZATION]: PWA description
    description:
      "Production-ready MERN + Next.js Authentication & Session Boilerplate",
    start_url: "/",
    display: "standalone",
    // [PROJECT-CUSTOMIZATION]: Splash screen and app launch background color
    background_color: "#09090b",
    // [PROJECT-CUSTOMIZATION]: Mobile browser toolbar color (emerald-500)
    theme_color: "#10b981",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
