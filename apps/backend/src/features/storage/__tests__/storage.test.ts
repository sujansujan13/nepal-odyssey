import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { LocalStorageProvider } from "../providers/local.provider.js";
import { validateFileConstraints } from "@starter/validations";

describe("Storage Engine & Providers Test Suite", () => {
  const testUploadsDir = path.resolve(process.cwd(), "uploads");
  const localProvider = new LocalStorageProvider();

  it("should enforce validation constraints on file size and mime types", () => {
    // Valid avatar
    const validAvatar = validateFileConstraints("image/png", 1024 * 1024, "avatar");
    assert.equal(validAvatar.valid, true);

    // Oversized avatar (> 5MB)
    const oversizedAvatar = validateFileConstraints("image/png", 6 * 1024 * 1024, "avatar");
    assert.equal(oversizedAvatar.valid, false);
    assert.match(oversizedAvatar.error || "", /must be less than 5MB/i);

    // Invalid mime type for avatar
    const invalidMime = validateFileConstraints("application/pdf", 1024, "avatar");
    assert.equal(invalidMime.valid, false);
    assert.match(invalidMime.error || "", /must be an image/i);
  });

  it("should successfully save, verify, and delete a local avatar file", async () => {
    const dummyBuffer = Buffer.from("fake-avatar-image-content-for-testing");
    const filename = `test-avatar-${Date.now()}.png`;

    // 1. Upload to local disk provider
    const result = await localProvider.upload(
      {
        buffer: dummyBuffer,
        originalname: filename,
        mimetype: "image/png",
        size: dummyBuffer.length,
      },
      { category: "avatar" },
    );

    assert.equal(result.provider, "local");
    assert.match(result.url, /^\/uploads\/avatar\//);
    assert.ok(result.key.startsWith("avatar/"));

    // 2. Verify file exists physically on disk
    const diskPath = path.join(testUploadsDir, result.key);
    const stat = await fs.stat(diskPath);
    assert.ok(stat.isFile());
    assert.equal(stat.size, dummyBuffer.length);

    // 3. Delete the file
    await localProvider.delete(result.key);

    // 4. Verify file is gone from disk
    let exists = true;
    try {
      await fs.stat(diskPath);
    } catch {
      exists = false;
    }
    assert.equal(exists, false, "File should no longer exist on disk");
  });

  it("should safely prevent directory traversal in delete operations", async () => {
    const maliciousKey = "../../../etc/passwd";
    await assert.rejects(
      async () => {
        await localProvider.delete(maliciousKey);
      },
      (err: any) => {
        return err.statusCode === 403 && /Invalid file path traversal/i.test(err.message);
      },
    );
  });

  it("should fail gracefully on invalid input in Cloudinary driver", async () => {
    const { CloudinaryStorageProvider } = await import("../providers/cloudinary.provider.js");
    const cloudProvider = new CloudinaryStorageProvider();

    await assert.rejects(
      async () => {
        // @ts-expect-error test invalid buffer
        await cloudProvider.upload({ buffer: null });
      },
      (err: any) => {
        return err.statusCode === 400 && /Invalid file buffer/i.test(err.message);
      },
    );
  });
});
