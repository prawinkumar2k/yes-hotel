import type { NextFunction, Request, Response } from "express";

/**
 * ID photos are stored on the booking as text (a few hundred KB each). Lists, dashboards and reports never show them,
 * but were downloading every one of them on every refresh, which made the screens slow.
 *
 * So every list answer carries only how many photos there are (`idProofCount`, with `idProofImages: []`). The photos
 * themselves are sent only where one booking is opened (booking details, registration card) or asked for by id
 * (GET /api/bookings/:id/id-documents).
 */
const ID = "[a-f0-9]{24}";
const FULL_PHOTO_ROUTES = [
  new RegExp(`^/api/admin/bookings/${ID}$`, "i"),
  new RegExp(`^/api/bookings/${ID}$`, "i"),
  new RegExp(`^/api/bookings/${ID}/id-documents$`, "i"),
  new RegExp(`^/api/front-desk/registration/${ID}/`, "i"),
  new RegExp(`^/api/guests/${ID}`, "i"),
];

export const sendsFullPhotos = (path: string) => FULL_PHOTO_ROUTES.some((r) => r.test(path));

export function slim(value: any): any {
  if (value === null || typeof value !== "object") return value;
  if (typeof value.toJSON === "function") {
    const json = value.toJSON();
    return json === value ? value : slim(json);
  }
  if (Buffer.isBuffer(value)) return value;
  if (Array.isArray(value)) return value.map(slim);
  const out: Record<string, unknown> = {};
  for (const [key, v] of Object.entries(value)) {
    if (key === "idProofImages" && Array.isArray(v)) {
      out.idProofImages = [];
      out.idProofCount = v.length;
    } else out[key] = slim(v);
  }
  return out;
}

export function slimIdImages(req: Request, res: Response, next: NextFunction) {
  if (req.method !== "GET" || sendsFullPhotos(req.originalUrl.split("?")[0])) return next();
  const json = res.json.bind(res);
  res.json = (body: unknown) => json(slim(body));
  next();
}
