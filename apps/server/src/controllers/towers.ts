import { ORPCError } from "@orpc/server";
import type * as _Context from "@/lib/context";
import z from "zod";
import { authorized } from "@/middlewares/auth.middleware";
import { db } from "@/lib/db";

// ─── List towers ──────────────────────────────────────────────────────────────

const listTowers = authorized
  .input(z.object({ organizationId: z.string() }))
  .route({ method: "GET", path: "/organizations/{organizationId}/towers" })
  .handler(async ({ input }) => {
    const towers = await db.tower.findMany({
      where: { organizationId: input.organizationId },
      include: {
        _count: { select: { flats: true } },
      },
      orderBy: { name: "asc" },
    });
    return { towers };
  });

// ─── Create tower ─────────────────────────────────────────────────────────────

const createTower = authorized
  .input(
    z.object({
      organizationId: z.string(),
      name: z.string().min(1),
      totalFloors: z.number().int().min(1),
    })
  )
  .route({ method: "POST", path: "/organizations/{organizationId}/towers" })
  .handler(async ({ input }) => {
    const tower = await db.tower.create({
      data: {
        organizationId: input.organizationId,
        name: input.name,
        totalFloors: input.totalFloors,
      },
    });
    return { tower };
  });

// ─── List flats ───────────────────────────────────────────────────────────────

const listFlats = authorized
  .input(
    z.object({
      organizationId: z.string(),
      towerId: z.string().optional(),
      status: z.enum(["vacant", "occupied"]).optional(),
    })
  )
  .route({ method: "GET", path: "/organizations/{organizationId}/flats" })
  .handler(async ({ input }) => {
    const flats = await db.flat.findMany({
      where: {
        organizationId: input.organizationId,
        ...(input.towerId ? { towerId: input.towerId } : {}),
        ...(input.status ? { status: input.status } : {}),
      },
      include: {
        tower: { select: { name: true } },
        members: {
          select: { user: { select: { name: true, image: true } }, role: true },
        },
        _count: { select: { members: true } },
      },
      orderBy: [{ tower: { name: "asc" } }, { floor: "asc" }, { flatNumber: "asc" }],
    });
    return { flats };
  });

// ─── Create flat ──────────────────────────────────────────────────────────────

const createFlat = authorized
  .input(
    z.object({
      organizationId: z.string(),
      towerId: z.string(),
      flatNumber: z.string().min(1),
      floor: z.number().int().min(0),
    })
  )
  .route({ method: "POST", path: "/organizations/{organizationId}/flats" })
  .errors({
    TowerNotFound: { status: 404, data: z.object({ message: z.string() }) },
    FlatAlreadyExists: { status: 409, data: z.object({ message: z.string() }) },
  })
  .handler(async ({ input }) => {
    const tower = await db.tower.findFirst({
      where: { id: input.towerId, organizationId: input.organizationId },
    });
    if (!tower) {
      throw new ORPCError("TowerNotFound", { data: { message: "Tower not found." } });
    }

    const existing = await db.flat.findUnique({
      where: { towerId_flatNumber: { towerId: input.towerId, flatNumber: input.flatNumber } },
    });
    if (existing) {
      throw new ORPCError("FlatAlreadyExists", {
        data: { message: `Flat ${input.flatNumber} already exists in this tower.` },
      });
    }

    const flat = await db.flat.create({
      data: {
        organizationId: input.organizationId,
        towerId: input.towerId,
        flatNumber: input.flatNumber,
        floor: input.floor,
        status: "vacant",
      },
      include: { tower: { select: { name: true } } },
    });
    return { flat };
  });

// ─── Bulk create flats for a tower ───────────────────────────────────────────

const bulkCreateFlats = authorized
  .input(
    z.object({
      organizationId: z.string(),
      towerId: z.string(),
      flats: z.array(
        z.object({ flatNumber: z.string().min(1), floor: z.number().int().min(0) })
      ).min(1),
    })
  )
  .route({ method: "POST", path: "/organizations/{organizationId}/flats/bulk" })
  .errors({
    TowerNotFound: { status: 404, data: z.object({ message: z.string() }) },
  })
  .handler(async ({ input }) => {
    const tower = await db.tower.findFirst({
      where: { id: input.towerId, organizationId: input.organizationId },
    });
    if (!tower) {
      throw new ORPCError("TowerNotFound", { data: { message: "Tower not found." } });
    }

    // createMany skips duplicates via skipDuplicates
    const result = await db.flat.createMany({
      data: input.flats.map((f) => ({
        organizationId: input.organizationId,
        towerId: input.towerId,
        flatNumber: f.flatNumber,
        floor: f.floor,
      })),
      skipDuplicates: true,
    });

    return { created: result.count };
  });

export { listTowers, createTower, listFlats, createFlat, bulkCreateFlats };