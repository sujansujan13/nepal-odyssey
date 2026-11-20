"use client";

import { useState, useCallback, useMemo } from "react";

export interface Identifiable {
  id: string;
}

export function useRowSelection<T extends Identifiable>() {
  const [selectedMap, setSelectedMap] = useState<Map<string, T>>(new Map());

  const selectedItems = useMemo(
    () => Array.from(selectedMap.values()),
    [selectedMap],
  );

  const selectedIds = useMemo(
    () => Array.from(selectedMap.keys()),
    [selectedMap],
  );

  const selectedCount = selectedMap.size;

  const isSelected = useCallback(
    (id: string) => selectedMap.has(id),
    [selectedMap],
  );

  const toggleSelect = useCallback((item: T) => {
    setSelectedMap((prev) => {
      const next = new Map(prev);
      if (next.has(item.id)) {
        next.delete(item.id);
      } else {
        next.set(item.id, item);
      }
      return next;
    });
  }, []);

  const removeSelection = useCallback((id: string) => {
    setSelectedMap((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Map(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const toggleSelectAll = useCallback((visibleItems: T[]) => {
    setSelectedMap((prev) => {
      const next = new Map(prev);
      const allSelected =
        visibleItems.length > 0 &&
        visibleItems.every((item) => next.has(item.id));

      if (allSelected) {
        // Deselect all visible on this page
        visibleItems.forEach((item) => next.delete(item.id));
      } else {
        // Select all visible on this page
        visibleItems.forEach((item) => next.set(item.id, item));
      }
      return next;
    });
  }, []);

  const isAllSelected = useCallback(
    (visibleItems: T[]) => {
      if (!visibleItems.length) return false;
      return visibleItems.every((item) => selectedMap.has(item.id));
    },
    [selectedMap],
  );

  const isPartiallySelected = useCallback(
    (visibleItems: T[]) => {
      if (!visibleItems.length) return false;
      const selectedCountOnPage = visibleItems.filter((item) =>
        selectedMap.has(item.id),
      ).length;
      return (
        selectedCountOnPage > 0 &&
        selectedCountOnPage < visibleItems.length
      );
    },
    [selectedMap],
  );

  const clearSelection = useCallback(() => {
    setSelectedMap(new Map());
  }, []);

  return {
    selectedMap,
    selectedItems,
    selectedIds,
    selectedCount,
    isSelected,
    toggleSelect,
    removeSelection,
    toggleSelectAll,
    isAllSelected,
    isPartiallySelected,
    clearSelection,
  };
}
