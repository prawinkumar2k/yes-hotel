import { HOTEL } from "../../../shared/hotel-info";

/**
 * Own title, description and crawlable text for the pages that are drawn only by JavaScript (About, Rooms, Gallery, FAQ,
 * Contact and the policy pages). Everything here comes from the hotel's verified facts (shared/hotel-info.ts) or the
 * database; nothing is invented (no ratings, awards, review counts or services the hotel does not have).
 *
 * Titles stay within about 60 characters and descriptions within about 155, which is what search results show.
 */
export type CorePage = {
  title: string; // already includes the brand where it fits
  description: string;
  h1: string;
  sub?: string;
  paragraphs: string[];
  bullets?: string[];
  breadcrumb: string; // name in the breadcrumb trail
};

export const MAX_TITLE = 60;
export const MAX_DESCRIPTION = 158;

/** Cuts text to fit, at the end of a sentence if possible, otherwise at a word, with no half words. */
export function fitDescription(text: string, max = MAX_DESCRIPTION): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const sentence = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "));
  if (sentence >= max * 0.6) return cut.slice(0, sentence + 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:\-–—\s]+$/, "") + "…";
}

const PATHS = ["/about", "/rooms", "/gallery", "/faq", "/contact", "/terms-and-conditions", "/privacy-policy", "/cancellation-and-refund"] as const;
export const isCorePath = (p: string) => (PATHS as readonly string[]).includes(p.replace(/\/$/, ""));

export function corePage(pathname: string, phone: string): CorePage | null {
  const path = pathname.replace(/\/$/, "");
  const where = "Hosa Road Junction, Electronic City, Bengaluru";
  const rooms = HOTEL.inRoom.slice(0, 6).join(", ").toLowerCase();
  switch (path) {
    case "/about":
      return {
        title: "About YES HOTELS | 3-Star Hotel, Hosa Road Junction",
        description: `YES HOTELS is a contemporary 3-star boutique hotel at Hosa Road Junction, Bengaluru. AC rooms, free Wi-Fi, parking, 24-hour desk. Call ${phone}.`,
        h1: "About YES HOTELS, Hosa Road Junction, Bengaluru",
        sub: HOTEL.category,
        breadcrumb: "About",
        paragraphs: [
          `YES HOTELS is a ${HOTEL.category.toLowerCase()} on Hosur Main Road at Hosa Road Junction, Bengaluru ${HOTEL.address.pincode}. ${HOTEL.landmark}.`,
          `Every room has ${rooms}. The hotel has a ${HOTEL.frontDesk}, a lift to all floors, free on-site parking, luggage storage and laundry service. Breakfast is available, with vegetarian and halal options.`,
          `Stays can be nightly, hourly or day-use, or weekly and monthly. Check-in is from ${HOTEL.checkIn} and check-out is by ${HOTEL.checkOut}.`,
        ],
        bullets: [...HOTEL.property],
      };
    case "/rooms":
      return {
        title: "Rooms & Rates | YES HOTELS, Hosa Road Junction",
        description: `Air-conditioned rooms at YES HOTELS, Hosa Road Junction, Bengaluru. Free Wi-Fi, TV, work desk, tea/coffee tray. See rates. Call ${phone}.`,
        h1: "Rooms and rates at YES HOTELS, Hosa Road Junction",
        sub: "Air-conditioned rooms with free Wi-Fi",
        breadcrumb: "Rooms",
        paragraphs: [`All rooms include: ${HOTEL.inRoom.join(", ").toLowerCase()}.`, "Book directly on this website for the hotel's own rates, or call the front desk."],
        bullets: [...HOTEL.inRoom],
      };
    case "/gallery":
      return {
        title: "Photo Gallery | YES HOTELS, Hosa Road Junction",
        description: `Photos of the rooms and the hotel at YES HOTELS, Hosa Road Junction, Bengaluru. See before you book, or call ${phone} to ask.`,
        h1: "Photo gallery: YES HOTELS, Hosa Road Junction, Bengaluru",
        breadcrumb: "Gallery",
        paragraphs: [`Pictures of the rooms and the hotel at ${HOTEL.name}, Hosa Road Junction, Bengaluru. For anything not shown, call the front desk on ${phone}.`],
      };
    case "/faq":
      return {
        title: "FAQs: Check-in, Parking, Wi-Fi | YES HOTELS",
        description: `Answers about check-in (${HOTEL.checkIn}), check-out (${HOTEL.checkOut}), parking, Wi-Fi, breakfast and bookings at YES HOTELS, Hosa Road Junction.`,
        h1: "Frequently asked questions: YES HOTELS, Bengaluru",
        breadcrumb: "FAQ",
        paragraphs: [`Check-in is from ${HOTEL.checkIn} and check-out is by ${HOTEL.checkOut}. The ${HOTEL.frontDesk} is open at any hour. For anything else, call ${phone}.`],
      };
    case "/contact":
      return {
        title: "Contact & Directions | YES HOTELS, Bengaluru",
        description: `Call ${phone} (24-hour front desk) or visit YES HOTELS at Hosur Main Road, Hosa Road Junction, near Hosa Road Metro, Electronic City, Bengaluru.`,
        h1: "Contact YES HOTELS, Hosa Road Junction, Bengaluru",
        sub: "Call, WhatsApp or visit",
        breadcrumb: "Contact",
        paragraphs: [
          `${HOTEL.name}, ${HOTEL.address.line1}, ${HOTEL.address.line2}, ${HOTEL.address.area}, ${HOTEL.address.city}, ${HOTEL.address.state} ${HOTEL.address.pincode}.`,
          `${HOTEL.landmark}. Phone and WhatsApp: ${phone} (${HOTEL.frontDesk}).`,
        ],
      };
    case "/terms-and-conditions":
      return {
        title: "Terms & Conditions | YES HOTELS",
        description: `The terms that apply to stays and bookings at YES HOTELS, Hosa Road Junction, Bengaluru. Questions? Call ${phone}.`,
        h1: "Terms and conditions: YES HOTELS",
        breadcrumb: "Terms and Conditions",
        paragraphs: [`These terms apply to stays and bookings at ${HOTEL.name}, Hosa Road Junction, Bengaluru. For questions, call ${phone}.`],
      };
    case "/privacy-policy":
      return {
        title: "Privacy Policy | YES HOTELS",
        description: `How YES HOTELS, Hosa Road Junction, Bengaluru collects, uses and protects your booking and guest details. Questions? Call ${phone}.`,
        h1: "Privacy policy: YES HOTELS",
        breadcrumb: "Privacy Policy",
        paragraphs: [`How ${HOTEL.name} collects, uses and protects the details you give when you book or stay. For questions, call ${phone}.`],
      };
    case "/cancellation-and-refund":
      return {
        title: "Cancellation & Refund Policy | YES HOTELS",
        description: `How to cancel a booking at YES HOTELS, Hosa Road Junction, Bengaluru, and how refunds work. Questions? Call ${phone}.`,
        h1: "Cancellation and refund policy: YES HOTELS",
        breadcrumb: "Cancellation and Refund",
        paragraphs: [`How to cancel a booking at ${HOTEL.name} and how refunds work. You can cancel from My Bookings on this website or by calling ${phone}.`],
      };
    default:
      return null;
  }
}
