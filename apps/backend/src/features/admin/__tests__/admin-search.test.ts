import { describe, it } from "node:test";
import assert from "node:assert/strict";

describe("Admin Search Query Logic", () => {
  it("should safely sanitize regex special characters to prevent ReDoS", () => {
    const maliciousInputs = [
      "(a+)+",
      "[a-z]*",
      "user.*@example\\.com",
      "test(name)?",
      "$100",
      "hello{1,100}",
    ];

    for (const input of maliciousInputs) {
      const sanitized = input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      // Compiling the sanitized regex should never throw syntax error
      const regex = new RegExp(sanitized, "i");
      assert.ok(regex instanceof RegExp);
      // Literal match should work
      assert.ok(regex.test(input));
    }
  });

  it("should correctly compute totalPages across pagination boundaries", () => {
    const calculatePages = (total: number, limit: number) => Math.ceil(total / limit) || 1;

    assert.equal(calculatePages(0, 20), 1);
    assert.equal(calculatePages(5, 20), 1);
    assert.equal(calculatePages(20, 20), 1);
    assert.equal(calculatePages(21, 20), 2);
    assert.equal(calculatePages(105, 20), 6);
  });
});
