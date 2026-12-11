import { describe, expect, it } from "vitest";
import mongoose from "mongoose";
import { sendsFullPhotos, slim } from "./slim-id-images";

const id = "6afaa209961d7eec7327c237";

describe("ID photos are left out of lists", () => {
  it("replaces the photos with a count, wherever they are in the answer", () => {
    const oid = new mongoose.Types.ObjectId();
    const when = new Date("2026-12-11T00:00:00Z");
    const out = slim({ data: { bookings: [{ _id: oid, checkInDate: when, guestDetails: { firstName: "A", idProofImages: ["x".repeat(1000), "y"] } }], total: 1 } });
    const b = out.data.bookings[0];
    expect(b.guestDetails).toEqual({ firstName: "A", idProofImages: [], idProofCount: 2 });
    expect(b._id).toBe(String(oid));
    expect(b.checkInDate).toBe(when.toISOString());
    expect(JSON.stringify(out).length).toBeLessThan(300);
  });

  it("still sends the photos where one booking is opened", () => {
    expect(sendsFullPhotos(`/api/admin/bookings/${id}`)).toBe(true);
    expect(sendsFullPhotos(`/api/bookings/${id}/id-documents`)).toBe(true);
    expect(sendsFullPhotos("/api/admin/bookings")).toBe(false);
    expect(sendsFullPhotos("/api/front-desk/summary")).toBe(false);
    expect(sendsFullPhotos("/api/reception/billing-queue")).toBe(false);
  });
});
