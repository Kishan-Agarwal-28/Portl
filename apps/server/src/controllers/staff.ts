import { ORPCError } from "@orpc/server";
import type * as _Context from "@/lib/context";
import z from "zod";
import { authorized } from "@/middlewares/auth.middleware";
import { db } from "@/lib/db";

// ─── List staff ───────────────────────────────────────────────────────────────

const listStaff = authorized
  .input(
    z.object({
      organizationId: z.string(),
      role: z.string().optional(),
      isActive: z.boolean().optional(),
    })
  )
  .route({ method: "GET", path: "/organizations/{organizationId}/staff" })
  .handler(async ({ input }) => {
    const staff = await db.staff.findMany({
      where: {
        organizationId: input.organizationId,
        ...(input.role ? { role: input.role } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      },
      orderBy: [{ isActive: "desc" }, { name: "asc" }],
    });
    return { staff };
  });

// ─── Create staff member ──────────────────────────────────────────────────────

const createStaff = authorized
  .input(
    z.object({
      organizationId: z.string(),
      name: z.string().min(1),
      role: z.string().min(1),
      phone: z.string().optional(),
      email: z.string().email().optional(),
      photo: z.string().url().optional(),
      startDate: z.string().datetime().optional(),
    })
  )
  .route({ method: "POST", path: "/organizations/{organizationId}/staff" })
  .handler(async ({ input }) => {
    const staff = await db.staff.create({
      data: {
        organizationId: input.organizationId,
        name: input.name,
        role: input.role,
        phone: input.phone,
        email: input.email,
        photo: input.photo,
        startDate: input.startDate ? new Date(input.startDate) : null,
      },
    });
    return { staff };
  });

// ─── Update staff member ──────────────────────────────────────────────────────

const updateStaff = authorized
  .input(
    z.object({
      organizationId: z.string(),
      staffId: z.string(),
      name: z.string().optional(),
      role: z.string().optional(),
      phone: z.string().nullable().optional(),
      email: z.string().email().nullable().optional(),
      photo: z.string().url().nullable().optional(),
      isActive: z.boolean().optional(),
      endDate: z.string().datetime().nullable().optional(),
    })
  )
  .route({ method: "PATCH", path: "/organizations/{organizationId}/staff/{staffId}" })
  .errors({
    StaffNotFound: { status: 404, data: z.object({ message: z.string() }) },
  })
  .handler(async ({ input }) => {
    const existing = await db.staff.findFirst({
      where: { id: input.staffId, organizationId: input.organizationId },
    });
    if (!existing) {
      throw new ORPCError("StaffNotFound", { data: { message: "Staff member not found." } });
    }
    const staff = await db.staff.update({
      where: { id: input.staffId },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.role !== undefined ? { role: input.role } : {}),
        ...(input.phone !== undefined ? { phone: input.phone } : {}),
        ...(input.email !== undefined ? { email: input.email } : {}),
        ...(input.photo !== undefined ? { photo: input.photo } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        ...(input.endDate !== undefined
          ? { endDate: input.endDate ? new Date(input.endDate) : null }
          : {}),
      },
    });
    return { staff };
  });

// ─── Delete staff member ──────────────────────────────────────────────────────

const deleteStaff = authorized
  .input(z.object({ organizationId: z.string(), staffId: z.string() }))
  .route({ method: "DELETE", path: "/organizations/{organizationId}/staff/{staffId}" })
  .errors({
    StaffNotFound: { status: 404, data: z.object({ message: z.string() }) },
  })
  .handler(async ({ input }) => {
    const existing = await db.staff.findFirst({
      where: { id: input.staffId, organizationId: input.organizationId },
    });
    if (!existing) {
      throw new ORPCError("StaffNotFound", { data: { message: "Staff member not found." } });
    }
    await db.staff.delete({ where: { id: input.staffId } });
    return { success: true };
  });

export { listStaff, createStaff, updateStaff, deleteStaff };