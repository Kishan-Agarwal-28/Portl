import { ORPCError } from "@orpc/server";
import type * as _Context from "@/lib/context";
import z from "zod";
import { authorized } from "@/middlewares/auth.middleware";
import { db } from "@/lib/db";

// ─── List members of an organisation ─────────────────────────────────────────

const listMembers = authorized
  .input(
    z.object({
      organizationId: z.string(),
      search: z.string().optional(),
      role: z.string().optional(),
    })
  )
  .route({ method: "GET", path: "/organizations/{organizationId}/members" })
  .errors({
    OrganizationNotFound: {
      status: 404,
      data: z.object({ message: z.string(), requestedId: z.string() }),
    },
  })
  .handler(async ({ input }) => {
    const org = await db.organization.findUnique({
      where: { id: input.organizationId },
      select: { id: true },
    });
    if (!org) {
      throw new ORPCError("OrganizationNotFound", {
        data: { message: "Organisation not found.", requestedId: input.organizationId },
      });
    }

    const members = await db.member.findMany({
      where: {
        organizationId: input.organizationId,
        ...(input.role ? { role: input.role } : {}),
        ...(input.search
          ? {
              user: {
                name: { contains: input.search, mode: "insensitive" },
              },
            }
          : {}),
      },
      include: {
        user: { select: { id: true, name: true, email: true, image: true } },
        flat: {
          select: {
            id: true,
            flatNumber: true,
            floor: true,
            tower: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    return { members };
  });

// ─── Get a single member ──────────────────────────────────────────────────────

const getMember = authorized
  .input(z.object({ organizationId: z.string(), memberId: z.string() }))
  .route({ method: "GET", path: "/organizations/{organizationId}/members/{memberId}" })
  .errors({
    MemberNotFound: {
      status: 404,
      data: z.object({ message: z.string() }),
    },
  })
  .handler(async ({ input }) => {
    const member = await db.member.findFirst({
      where: { id: input.memberId, organizationId: input.organizationId },
      include: {
        user: { select: { id: true, name: true, email: true, image: true } },
        flat: {
          select: {
            id: true,
            flatNumber: true,
            floor: true,
            tower: { select: { id: true, name: true } },
          },
        },
      },
    });
    if (!member) {
      throw new ORPCError("MemberNotFound", {
        data: { message: "Member not found." },
      });
    }
    return { member };
  });

// ─── Update member role ───────────────────────────────────────────────────────

const updateMemberRole = authorized
  .input(
    z.object({
      organizationId: z.string(),
      memberId: z.string(),
      role: z.string(),
    })
  )
  .route({
    method: "PATCH",
    path: "/organizations/{organizationId}/members/{memberId}/role",
  })
  .errors({
    MemberNotFound: {
      status: 404,
      data: z.object({ message: z.string() }),
    },
  })
  .handler(async ({ input }) => {
    const existing = await db.member.findFirst({
      where: { id: input.memberId, organizationId: input.organizationId },
    });
    if (!existing) {
      throw new ORPCError("MemberNotFound", { data: { message: "Member not found." } });
    }
    const updated = await db.member.update({
      where: { id: input.memberId },
      data: { role: input.role },
      include: { user: true },
    });
    return { member: updated };
  });

// ─── Assign flat to member ────────────────────────────────────────────────────

const assignFlat = authorized
  .input(
    z.object({
      organizationId: z.string(),
      memberId: z.string(),
      flatId: z.string().nullable(),
    })
  )
  .route({
    method: "PATCH",
    path: "/organizations/{organizationId}/members/{memberId}/flat",
  })
  .errors({
    MemberNotFound: {
      status: 404,
      data: z.object({ message: z.string() }),
    },
    FlatNotFound: {
      status: 404,
      data: z.object({ message: z.string() }),
    },
  })
  .handler(async ({ input }) => {
    const existing = await db.member.findFirst({
      where: { id: input.memberId, organizationId: input.organizationId },
    });
    if (!existing) {
      throw new ORPCError("MemberNotFound", { data: { message: "Member not found." } });
    }
    if (input.flatId) {
      const flat = await db.flat.findFirst({
        where: { id: input.flatId, organizationId: input.organizationId },
      });
      if (!flat) {
        throw new ORPCError("FlatNotFound", { data: { message: "Flat not found in this organisation." } });
      }
    }
    const updated = await db.member.update({
      where: { id: input.memberId },
      data: { flatId: input.flatId },
      include: {
        user: true,
        flat: { include: { tower: true } },
      },
    });
    return { member: updated };
  });

export { listMembers, getMember, updateMemberRole, assignFlat };