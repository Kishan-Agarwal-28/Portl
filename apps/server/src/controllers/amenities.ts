import { ORPCError } from "@orpc/server";
import type * as _Context from "@/lib/context";
import z from "zod";
import { authorized } from "@/middlewares/auth.middleware";
import { db } from "@/lib/db";

// ─── List amenities ───────────────────────────────────────────────────────────

const listAmenities = authorized
  .input(
    z.object({
      organizationId: z.string(),
      status: z.enum(["active", "inactive", "maintenance"]).optional(),
    })
  )
  .route({ method: "GET", path: "/organizations/{organizationId}/amenities" })
  .handler(async ({ input }) => {
    const amenities = await db.amenity.findMany({
      where: {
        organizationId: input.organizationId,
        ...(input.status ? { status: input.status } : {}),
      },
      include: {
        _count: { select: { bookings: true } },
      },
      orderBy: { name: "asc" },
    });
    return { amenities };
  });

// ─── Create amenity ───────────────────────────────────────────────────────────

const createAmenity = authorized
  .input(
    z.object({
      organizationId: z.string(),
      name: z.string().min(1),
      description: z.string().optional(),
      capacity: z.number().int().min(1).optional(),
      openTime: z.string().optional(),  // "06:00"
      closeTime: z.string().optional(), // "22:00"
      slotDuration: z.number().int().min(15).optional(), // minutes
      pricePerSlot: z.number().min(0).optional(),
    })
  )
  .route({ method: "POST", path: "/organizations/{organizationId}/amenities" })
  .handler(async ({ input }) => {
    const amenity = await db.amenity.create({
      data: {
        organizationId: input.organizationId,
        name: input.name,
        description: input.description,
        capacity: input.capacity,
        openTime: input.openTime,
        closeTime: input.closeTime,
        slotDuration: input.slotDuration,
        pricePerSlot: input.pricePerSlot,
      },
    });
    return { amenity };
  });

// ─── Update amenity ───────────────────────────────────────────────────────────

const updateAmenity = authorized
  .input(
    z.object({
      organizationId: z.string(),
      amenityId: z.string(),
      name: z.string().optional(),
      description: z.string().nullable().optional(),
      status: z.enum(["active", "inactive", "maintenance"]).optional(),
      capacity: z.number().int().nullable().optional(),
      openTime: z.string().nullable().optional(),
      closeTime: z.string().nullable().optional(),
      slotDuration: z.number().int().nullable().optional(),
      pricePerSlot: z.number().nullable().optional(),
    })
  )
  .route({ method: "PATCH", path: "/organizations/{organizationId}/amenities/{amenityId}" })
  .errors({
    AmenityNotFound: { status: 404, data: z.object({ message: z.string() }) },
  })
  .handler(async ({ input }) => {
    const existing = await db.amenity.findFirst({
      where: { id: input.amenityId, organizationId: input.organizationId },
    });
    if (!existing) {
      throw new ORPCError("AmenityNotFound", { data: { message: "Amenity not found." } });
    }
    const { amenityId, organizationId, ...updateData } = input;
    const amenity = await db.amenity.update({
      where: { id: amenityId },
      data: updateData,
    });
    return { amenity };
  });

// ─── Book an amenity slot ─────────────────────────────────────────────────────

const bookAmenity = authorized
  .input(
    z.object({
      organizationId: z.string(),
      amenityId: z.string(),
      flatId: z.string(),
      bookedById: z.string(),
      date: z.string().datetime(),
      startTime: z.string(), // "09:00"
      endTime: z.string(),   // "10:00"
    })
  )
  .route({ method: "POST", path: "/organizations/{organizationId}/amenities/{amenityId}/bookings" })
  .errors({
    AmenityNotFound: { status: 404, data: z.object({ message: z.string() }) },
    AmenityUnavailable: { status: 400, data: z.object({ message: z.string() }) },
    SlotConflict: { status: 409, data: z.object({ message: z.string() }) },
  })
  .handler(async ({ input }) => {
    const amenity = await db.amenity.findFirst({
      where: { id: input.amenityId, organizationId: input.organizationId },
    });
    if (!amenity) {
      throw new ORPCError("AmenityNotFound", { data: { message: "Amenity not found." } });
    }
    if (amenity.status !== "active") {
      throw new ORPCError("AmenityUnavailable", {
        data: { message: `Amenity is currently ${amenity.status}.` },
      });
    }

    // Check for conflicting bookings on the same date and time slot
    const bookingDate = new Date(input.date);
    const conflict = await db.amenityBooking.findFirst({
      where: {
        amenityId: input.amenityId,
        date: bookingDate,
        status: "confirmed",
        AND: [
          { startTime: { lt: input.endTime } },
          { endTime: { gt: input.startTime } },
        ],
      },
    });
    if (conflict) {
      throw new ORPCError("SlotConflict", {
        data: { message: `This slot (${input.startTime}–${input.endTime}) is already booked.` },
      });
    }

    const booking = await db.amenityBooking.create({
      data: {
        amenityId: input.amenityId,
        flatId: input.flatId,
        bookedById: input.bookedById,
        date: bookingDate,
        startTime: input.startTime,
        endTime: input.endTime,
        status: "confirmed",
      },
      include: {
        amenity: { select: { name: true } },
        flat: { select: { flatNumber: true, tower: { select: { name: true } } } },
      },
    });
    return { booking };
  });

// ─── List bookings ────────────────────────────────────────────────────────────

const listBookings = authorized
  .input(
    z.object({
      organizationId: z.string(),
      amenityId: z.string().optional(),
      date: z.string().datetime().optional(),
      flatId: z.string().optional(),
    })
  )
  .route({ method: "GET", path: "/organizations/{organizationId}/amenities/bookings" })
  .handler(async ({ input }) => {
    const bookings = await db.amenityBooking.findMany({
      where: {
        amenity: { organizationId: input.organizationId },
        ...(input.amenityId ? { amenityId: input.amenityId } : {}),
        ...(input.date ? { date: new Date(input.date) } : {}),
        ...(input.flatId ? { flatId: input.flatId } : {}),
      },
      include: {
        amenity: { select: { name: true } },
        flat: { select: { flatNumber: true, tower: { select: { name: true } } } },
        bookedBy: { select: { user: { select: { name: true } } } },
      },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
    });
    return { bookings };
  });

export { listAmenities, createAmenity, updateAmenity, bookAmenity, listBookings };