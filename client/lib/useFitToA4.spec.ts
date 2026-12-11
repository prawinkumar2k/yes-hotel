import { describe, expect, it } from "vitest";
import { MIN_ZOOM, PAGE_HEIGHT_PX, zoomToFit } from "./useFitToA4";

describe("fit a document on one A4 page", () => {
  it("keeps the normal scale when it already fits", () => {
    expect(zoomToFit(900, 0.84)).toBe(0.84);
    expect(zoomToFit(1000, 1)).toBe(1);
  });
  it("shrinks just enough when it is taller than the page (e.g. with ID photos)", () => {
    const z = zoomToFit(1400, 0.84);
    expect(z).toBeLessThan(0.84);
    expect(1400 * z).toBeLessThanOrEqual(PAGE_HEIGHT_PX);
    expect(1400 * z).toBeGreaterThan(PAGE_HEIGHT_PX - 5);
  });
  it("does not shrink a very long bill into unreadable text", () => {
    expect(zoomToFit(PAGE_HEIGHT_PX / (MIN_ZOOM - 0.1), 1)).toBe(1);
  });
});
