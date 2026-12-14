import { describe, expect, it } from "vitest";
import { corePage, fitDescription, MAX_DESCRIPTION, MAX_TITLE } from "./seo-core-pages";

const PHONE = "+91 91876 98287";
const PATHS = ["/about", "/rooms", "/gallery", "/faq", "/contact", "/terms-and-conditions", "/privacy-policy", "/cancellation-and-refund"];

describe("page-specific SEO text", () => {
  const pages = PATHS.map((p) => [p, corePage(p, PHONE)!] as const);

  it("every core page has its own text", () => {
    for (const [p, c] of pages) expect(c, p).toBeTruthy();
    expect(new Set(pages.map(([, c]) => c.title)).size).toBe(PATHS.length);
    expect(new Set(pages.map(([, c]) => c.description)).size).toBe(PATHS.length);
    expect(new Set(pages.map(([, c]) => c.h1)).size).toBe(PATHS.length);
  });

  it("titles and descriptions fit what search results show", () => {
    for (const [p, c] of pages) {
      expect(c.title.length, `${p} title`).toBeLessThanOrEqual(MAX_TITLE);
      expect(c.description.length, `${p} description`).toBeLessThanOrEqual(MAX_DESCRIPTION);
      expect(c.description.length, `${p} description is not thin`).toBeGreaterThan(70);
    }
  });

  it("names the hotel and area, and states only verified facts", () => {
    for (const [p, c] of pages) {
      expect(`${c.title} ${c.description}`, p).toMatch(/YES HOTELS/);
      const text = JSON.stringify(c).toLowerCase();
      // the hotel has no spa, pool, gym, minibar, bar or banquet hall, and no review rating is published
      expect(text, p).not.toMatch(/\b(spa|swimming pool|gym|minibar|banquet|rated|stars? rating|award)/);
    }
  });

  it("is not defined for other paths", () => {
    expect(corePage("/search", PHONE)).toBeNull();
    expect(corePage("/rooms/deluxe-room", PHONE)).toBeNull();
    expect(corePage("/about/", PHONE)?.h1).toMatch(/About/);
  });
});

describe("fitDescription", () => {
  it("leaves short text alone", () => {
    expect(fitDescription("Short text.")).toBe("Short text.");
  });
  it("cuts at a sentence end when one is near the limit", () => {
    const text = "First sentence is here and it is reasonably long to be useful for readers. Second sentence adds much more detail than there is room for in a snippet of this size, so it is dropped.";
    const out = fitDescription(text, 120);
    expect(out.length).toBeLessThanOrEqual(120);
    expect(out.endsWith(".")).toBe(true);
  });
  it("never ends on half a word", () => {
    const out = fitDescription("word ".repeat(80), 100);
    expect(out.length).toBeLessThanOrEqual(101);
    expect(out.endsWith("…")).toBe(true);
    expect(out.replace("…", "").trim().endsWith("word")).toBe(true);
  });
});
