import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appServerDir = path.resolve(__dirname, "../.next/server/app");

console.log("\n🔍 Running Production SEO & Structured Data Verification...\n");

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✅ PASS: ${message}`);
    passed++;
  } else {
    console.error(`  ❌ FAIL: ${message}`);
    failed++;
  }
}

// 1. Verify robots.txt
const robotsFile = path.join(appServerDir, "robots.txt.body");
if (fs.existsSync(robotsFile)) {
  const content = fs.readFileSync(robotsFile, "utf-8");
  assert(content.includes("User-Agent: *"), "robots.txt contains global User-Agent");
  assert(content.includes("Allow: /login"), "robots.txt allows public routes");
  assert(content.includes("Disallow: /dashboard/"), "robots.txt fences private /dashboard");
  assert(content.includes("Sitemap:"), "robots.txt references dynamic sitemap");
} else {
  assert(false, "robots.txt build artifact found");
}

// 2. Verify Web App Manifest (PWA)
const manifestFile = path.join(appServerDir, "manifest.webmanifest.body");
if (fs.existsSync(manifestFile)) {
  try {
    const json = JSON.parse(fs.readFileSync(manifestFile, "utf-8"));
    assert(json.name === "Express Mongo Next Starter", "manifest.webmanifest has valid name");
    assert(json.theme_color === "#10b981", "manifest.webmanifest has valid theme_color");
    assert(json.display === "standalone", "manifest.webmanifest specifies standalone display");
  } catch (err) {
    assert(false, `manifest.webmanifest is valid JSON: ${err.message}`);
  }
} else {
  assert(false, "manifest.webmanifest build artifact found");
}

// 3. Verify Dynamic OpenGraph and Twitter Images
const ogImageFile = path.join(appServerDir, "opengraph-image.body");
const twitterImageFile = path.join(appServerDir, "twitter-image.body");
assert(
  fs.existsSync(ogImageFile) && fs.statSync(ogImageFile).size > 10000,
  "opengraph-image generated as valid binary PNG (>10KB)",
);
assert(
  fs.existsSync(twitterImageFile) && fs.statSync(twitterImageFile).size > 10000,
  "twitter-image generated as valid binary PNG (>10KB)",
);

// 4. Verify Root HTML Metadata & Structured Data
const indexHtmlFile = path.join(appServerDir, "index.html");
if (fs.existsSync(indexHtmlFile)) {
  const html = fs.readFileSync(indexHtmlFile, "utf-8");

  assert(html.includes("<title>Express Mongo Next Starter"), "HTML contains formatted title");
  assert(html.includes('rel="canonical"'), "HTML contains canonical URL link");
  assert(html.includes('property="og:image"'), "HTML contains og:image meta tag");
  assert(html.includes('name="twitter:card"'), "HTML contains twitter:card meta tag");
  assert(html.includes('rel="manifest"'), "HTML links to webmanifest");

  // Verify Schema.org JSON-LD
  const match = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/);
  if (match && match[1]) {
    try {
      const parsed = JSON.parse(match[1]);
      assert(parsed["@type"] === "SoftwareApplication", "JSON-LD defines SoftwareApplication");
      assert(Array.isArray(parsed.featureList) && parsed.featureList.length > 0, "JSON-LD includes featureList");
      assert(parsed.offers?.price === "0", "JSON-LD specifies pricing offer");
    } catch (e) {
      assert(false, `JSON-LD structured data parses valid JSON: ${e.message}`);
    }
  } else {
    assert(false, "Found application/ld+json script tag in index.html");
  }
} else {
  assert(false, "index.html build artifact found");
}

console.log(`\n📊 Verification Summary: ${passed} passed, ${failed} failed.\n`);
if (failed > 0) process.exit(1);
