import { useEffect } from "react";

// One A4 portrait page with 8 mm margins on every side, in CSS pixels (96 per inch): 210 x 297 mm minus 16 mm each way.
export const PAGE_MARGIN_MM = 8;
export const PAGE_WIDTH_PX = Math.floor(((210 - 2 * PAGE_MARGIN_MM) / 25.4) * 96); // 733
// A little less than the full 1062 px, so a rounding difference can never push the last line onto a new page.
export const PAGE_HEIGHT_PX = Math.floor(((297 - 2 * PAGE_MARGIN_MM) / 25.4) * 96) - 24;
/** Below this the text is too small to read: a very long bill is then left to run onto a second page. */
export const MIN_ZOOM = 0.55;

/**
 * The scale that makes a sheet fit one page. `heightAt(zoom)` gives the sheet's height (before scaling) when laid out for that
 * scale: scaling a sheet down also makes it wider on the page, so fewer lines wrap and it gets shorter. The scale is lowered
 * step by step from the normal one until the scaled sheet fits.
 */
export function zoomToFit(heightAt: (zoom: number) => number, base: number): number {
  let z = base;
  for (let i = 0; i < 40 && z >= MIN_ZOOM; i++) {
    const h = heightAt(z);
    if (!(h > 0) || h * z <= PAGE_HEIGHT_PX) return Math.floor(z * 1000) / 1000;
    z *= 0.97;
  }
  return base; // too long to shrink readably: let it run onto a second page
}

const PRINT_CSS = `@page { size: A4 portrait; margin: ${PAGE_MARGIN_MM}mm; } @media print { #root { padding: 0 !important; } }`;

/**
 * Makes every element marked data-fit-a4="<normal print scale>" (a registration card, an invoice) print on ONE A4 page,
 * however many ID photos or lines it has. Just before printing each sheet is measured as it will be laid out on paper and
 * scaled down only as much as needed; the last sheet does not force an empty page after it.
 */
export function useFitToA4() {
  useEffect(() => {
    const style = document.createElement("style");
    style.setAttribute("data-fit-a4-page", "");
    style.textContent = PRINT_CSS;
    document.head.appendChild(style);

    const sheets = () => Array.from(document.querySelectorAll<HTMLElement>("[data-fit-a4]"));
    const measure = (el: HTMLElement, zoom: number) => {
      // On an off-screen copy at the width the sheet gets on paper, so screen-only text sizes do not count.
      const copy = el.cloneNode(true) as HTMLElement;
      copy.removeAttribute("data-fit-a4");
      copy.querySelectorAll('[class*="print:hidden"]').forEach((n) => n.remove());
      Object.assign(copy.style, { position: "absolute", left: "-10000px", top: "0", width: `${PAGE_WIDTH_PX / zoom}px`, maxWidth: "none", minHeight: "0", margin: "0", padding: "0", zoom: "1" });
      document.body.appendChild(copy);
      const height = copy.scrollHeight;
      copy.remove();
      return height;
    };
    const fit = () => {
      const all = sheets();
      all.forEach((el, i) => {
        el.style.zoom = String(zoomToFit((z) => measure(el, z), Number(el.dataset.fitA4) || 1));
        // A page break after the very last sheet would print an empty page.
        if (i === all.length - 1) el.style.setProperty("break-after", "auto", "important");
      });
    };
    const reset = () => sheets().forEach((el) => { el.style.zoom = ""; el.style.removeProperty("break-after"); });
    window.addEventListener("beforeprint", fit);
    window.addEventListener("afterprint", reset);
    return () => {
      window.removeEventListener("beforeprint", fit);
      window.removeEventListener("afterprint", reset);
      style.remove();
    };
  }, []);
}
