import { useEffect } from "react";

// A4 portrait printable area with 8 mm margins, in CSS pixels (96 per inch), with a little to spare.
export const PAGE_WIDTH_PX = 730;
export const PAGE_HEIGHT_PX = 1030;
/** Below this the text is too small to read: a very long bill is then left to run onto a second page. */
export const MIN_ZOOM = 0.55;

/** The scale that makes a sheet of this height fit one page; never larger than `base`, never below the readable minimum. */
export function zoomToFit(height: number, base: number): number {
  if (!(height > 0)) return base;
  const needed = PAGE_HEIGHT_PX / height;
  if (needed >= base) return base;
  return needed >= MIN_ZOOM ? Math.floor(needed * 1000) / 1000 : base;
}

/**
 * Makes every element marked data-fit-a4="<normal print scale>" (a registration card, an invoice) print on ONE A4 page,
 * however many ID photos or lines it has: just before printing, each is measured and scaled down only as much as needed.
 */
export function useFitToA4() {
  useEffect(() => {
    const sheets = () => Array.from(document.querySelectorAll<HTMLElement>("[data-fit-a4]"));
    const fit = () => {
      for (const el of sheets()) {
        const base = Number(el.dataset.fitA4) || 1;
        // Measured on an off-screen copy at the printed width, so screen-only text sizes do not count.
        const copy = el.cloneNode(true) as HTMLElement;
        copy.removeAttribute("data-fit-a4");
        copy.querySelectorAll('[class*="print:hidden"]').forEach((n) => n.remove());
        Object.assign(copy.style, { position: "absolute", left: "-10000px", top: "0", width: `${PAGE_WIDTH_PX / base}px`, maxWidth: "none", minHeight: "0", margin: "0", padding: "0", zoom: "1" });
        document.body.appendChild(copy);
        const height = copy.scrollHeight;
        copy.remove();
        el.style.zoom = String(zoomToFit(height, base));
      }
    };
    const reset = () => sheets().forEach((el) => { el.style.zoom = ""; });
    window.addEventListener("beforeprint", fit);
    window.addEventListener("afterprint", reset);
    return () => {
      window.removeEventListener("beforeprint", fit);
      window.removeEventListener("afterprint", reset);
    };
  }, []);
}
