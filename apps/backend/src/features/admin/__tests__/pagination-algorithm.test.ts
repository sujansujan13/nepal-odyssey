import { describe, it } from "node:test";
import assert from "node:assert/strict";

// Sliding window algorithm mirrored from pagination.tsx
function generatePaginationWindow(
  currentPage: number,
  totalPages: number,
  siblingCount = 1,
) {
  const totalPageNumbersToShow = siblingCount * 2 + 5;
  if (totalPages <= totalPageNumbersToShow) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const leftSiblingIndex = Math.max(currentPage - siblingCount, 1);
  const rightSiblingIndex = Math.min(currentPage + siblingCount, totalPages);

  const shouldShowLeftEllipsis = leftSiblingIndex > 2;
  const shouldShowRightEllipsis = rightSiblingIndex < totalPages - 2;

  if (!shouldShowLeftEllipsis && shouldShowRightEllipsis) {
    const leftItemCount = 3 + 2 * siblingCount;
    const leftRange = Array.from({ length: leftItemCount }, (_, i) => i + 1);
    return [...leftRange, "ellipsis-right", totalPages];
  }

  if (shouldShowLeftEllipsis && !shouldShowRightEllipsis) {
    const rightItemCount = 3 + 2 * siblingCount;
    const rightRange = Array.from(
      { length: rightItemCount },
      (_, i) => totalPages - rightItemCount + i + 1,
    );
    return [1, "ellipsis-left", ...rightRange];
  }

  if (shouldShowLeftEllipsis && shouldShowRightEllipsis) {
    const middleRange = Array.from(
      { length: rightSiblingIndex - leftSiblingIndex + 1 },
      (_, i) => leftSiblingIndex + i,
    );
    return [1, "ellipsis-left", ...middleRange, "ellipsis-right", totalPages];
  }

  return Array.from({ length: totalPages }, (_, i) => i + 1);
}

describe("Reusable Pagination Sliding Window Algorithm", () => {
  it("should return all page numbers when totalPages <= 7", () => {
    assert.deepEqual(generatePaginationWindow(1, 5), [1, 2, 3, 4, 5]);
    assert.deepEqual(generatePaginationWindow(3, 7), [1, 2, 3, 4, 5, 6, 7]);
  });

  it("should show right ellipsis when current page is near the start", () => {
    const result = generatePaginationWindow(2, 20);
    assert.deepEqual(result, [1, 2, 3, 4, 5, "ellipsis-right", 20]);
  });

  it("should show left ellipsis when current page is near the end", () => {
    const result = generatePaginationWindow(19, 20);
    assert.deepEqual(result, [1, "ellipsis-left", 16, 17, 18, 19, 20]);
  });

  it("should show both left and right ellipses when current page is in the middle", () => {
    const result = generatePaginationWindow(10, 20);
    assert.deepEqual(result, [1, "ellipsis-left", 9, 10, 11, "ellipsis-right", 20]);
  });
});
