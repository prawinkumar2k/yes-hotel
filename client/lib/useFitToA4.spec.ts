import { describe, expect, it } from "vitest";
import { MIN_ZOOM, PAGE_HEIGHT_PX, zoomToFit } from "./useFitToA4";

describe("fit a document on one A4 page", () => {
  it("keeps the normal scale when it already fits", () => {
    expect(zoomToFit(() => 900, 0.84)).toBe(0.84);
    expect(zoomToFit(() => 1000, 1)).toBe(1);
  });

  it("shrinks just enough when it is taller than the page", () => {
    // a sheet of 1250 px at full size gets shorter as it is scaled down (it is laid out wider)
    const heightAt = (z: number) => 1250 - (0.84 - z) * 400;
    const z = zoomToFit(heightAt, 0.84);
    expect(z).toBeLessThan(0.84);
    expect(heightAt(z) * z).toBeLessThanOrEqual(PAGE_HEIGHT_PX);
    expect(heightAt(z * 1.04) * z * 1.04).toBeGreaterThan(PAGE_HEIGHT_PX - 40); // not shrunk far more than needed
  });

  it("does not shrink a very long bill into unreadable text", () => {
    expect(zoomToFit(() => PAGE_HEIGHT_PX / (MIN_ZOOM - 0.1), 1)).toBe(1);
  });
});
