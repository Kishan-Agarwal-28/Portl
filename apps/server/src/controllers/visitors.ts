import { ORPCError } from "@orpc/server";
import type * as _Context from "@/lib/context";
import z from "zod";
import { authorized } from "@/middlewares/auth.middleware";
import { db } from "@/lib/db";

const VisitorType = z.enum(["guest", "delivery", "cab", "service"]);
const VisitorStatus = z.enum(["pending", "approved", "rejected", "exited"]);

// ─── List visitors ────────────────────────────────────────────────────────────

const listVisitors = authorized
  .input(
    z.object({
      organizationId: z.string(),
      flatId: z.string().optional(),
      status: VisitorStatus.optional(),
      type: VisitorType.optional(),
      limit: z.number().int().min(1).max(50).default(20),
      cursor: z.string().optional(),
    })
  )
 .output(
    z.object({
      visitors: z.array(
        z.object({
          id: z.string(),
          createdAt: z.date(),
          updatedAt: z.date(),
          name: z.string(),
          flatId: z.string(),
          type: VisitorType,
          organizationId: z.string(),
          status: VisitorStatus,
          requestedById: z.string(),
          approvedById: z.string().nullable(),
          phone: z.string().nullable(),
          purpose: z.string().nullable(),
          qrToken: z.string().nullable(),
          qrExpiresAt: z.date().nullable(),
          approvedAt: z.date().nullable(),
          entryAt: z.date().nullable(),
          exitAt: z.date().nullable(),
          flat: z
            .object({
              flatNumber: z.string(),
              tower: z.object({
                name: z.string(),
              }),
            })
            .nullable(),

          requestedBy: z
            .object({
              user: z.object({
                name: z.string(),
              }),
            })
            .nullable(),

          approvedBy: z
            .object({
              user: z.object({
                name: z.string(),
              }),
            })
            .nullable(),

          logs: z.array(
            z.object({
              id: z.string().optional(),
              timestamp: z.date().or(z.string()).optional(),
              status: z.string().optional(),
              notes: z.string().nullable().optional(),
            }).passthrough() // Allows extra log fields without throwing error
          ),
        })
      ),
      nextCursor: z.string().nullable(),
    })
  )
  .route({ method: "GET", path: "/organizations/{organizationId}/visitors" })
 .handler(async ({ input }) => {
    const visitors = await db.visitor.findMany({
      where: {
        organizationId: input.organizationId,
        ...(input.flatId ? { flatId: input.flatId } : {}),
        ...(input.status ? { status: input.status } : {}),
        ...(input.type ? { type: input.type } : {}),
        ...(input.cursor ? { createdAt: { lt: new Date(input.cursor) } } : {}),
      },
      include: {
        flat: { select: { flatNumber: true, tower: { select: { name: true } } } },
        requestedBy: { select: { user: { select: { name: true } } } },
        approvedBy: { select: { user: { select: { name: true } } } },
        logs: { orderBy: { timestamp: "desc" }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
      take: input.limit,
    });

    const nextCursor =
      visitors.length === input.limit
        ? visitors[visitors.length - 1].createdAt.toISOString()
        : null;

    // FIX: Map the array to strictly cast the string fields to your Zod enums
    const formattedVisitors = visitors.map((visitor) => ({
      ...visitor,
      type: visitor.type as z.infer<typeof VisitorType>,
      status: visitor.status as z.infer<typeof VisitorStatus>,
    }));

    // Return the formatted mapped array
    return { 
      visitors: formattedVisitors, 
      nextCursor 
    };
  });

// ─── Log a visitor (guard/resident creates) ───────────────────────────────────

const createVisitor = authorized
  .input(
    z.object({
      organizationId: z.string(),
      requestedById: z.string(),
      flatId: z.string(),
      name: z.string().min(1),
      phone: z.string().optional(),
      type: VisitorType.default("guest"),
      vehicleNo: z.string().optional(),
      expectedAt: z.string().datetime().optional(),
    })
  )
  .route({ method: "POST", path: "/organizations/{organizationId}/visitors" })
  .errors({
    MemberNotFound: { status: 403, data: z.object({ message: z.string() }) },
    FlatNotFound: { status: 404, data: z.object({ message: z.string() }) },
  })
  .handler(async ({ input }) => {
    const [member, flat] = await Promise.all([
      db.member.findFirst({ where: { id: input.requestedById, organizationId: input.organizationId } }),
      db.flat.findFirst({ where: { id: input.flatId, organizationId: input.organizationId } }),
    ]);
    if (!member) {
      throw new ORPCError("MemberNotFound", { data: { message: "Member not found." } });
    }
    if (!flat) {
      throw new ORPCError("FlatNotFound", { data: { message: "Flat not found." } });
    }

    const visitor = await db.visitor.create({
      data: {
        organizationId: input.organizationId,
        flatId: input.flatId,
        requestedById: input.requestedById,
        name: input.name,
        phone: input.phone,
        type: input.type,
        vehicleNo: input.vehicleNo,
        expectedAt: input.expectedAt ? new Date(input.expectedAt) : null,
        status: "pending",
      },
      include: {
        flat: { select: { flatNumber: true, tower: { select: { name: true } } } },
      },
    });
    return { visitor };
  });

// ─── Approve visitor ──────────────────────────────────────────────────────────

const approveVisitor = authorized
  .input(
    z.object({
      organizationId: z.string(),
      visitorId: z.string(),
      approvedById: z.string(),
    })
  )
  .route({ method: "PATCH", path: "/organizations/{organizationId}/visitors/{visitorId}/approve" })
  .errors({
    VisitorNotFound: { status: 404, data: z.object({ message: z.string() }) },
  })
  .handler(async ({ input }) => {
    const existing = await db.visitor.findFirst({
      where: { id: input.visitorId, organizationId: input.organizationId },
    });
    if (!existing) {
      throw new ORPCError("VisitorNotFound", { data: { message: "Visitor not found." } });
    }
    const visitor = await db.visitor.update({
      where: { id: input.visitorId },
      data: { status: "approved", approvedById: input.approvedById },
    });
    return { visitor };
  });

// ─── Reject visitor ───────────────────────────────────────────────────────────

const rejectVisitor = authorized
  .input(
    z.object({
      organizationId: z.string(),
      visitorId: z.string(),
    })
  )
  .route({ method: "PATCH", path: "/organizations/{organizationId}/visitors/{visitorId}/reject" })
  .errors({
    VisitorNotFound: { status: 404, data: z.object({ message: z.string() }) },
  })
  .handler(async ({ input }) => {
    const existing = await db.visitor.findFirst({
      where: { id: input.visitorId, organizationId: input.organizationId },
    });
    if (!existing) {
      throw new ORPCError("VisitorNotFound", { data: { message: "Visitor not found." } });
    }
    const visitor = await db.visitor.update({
      where: { id: input.visitorId },
      data: { status: "rejected" },
    });
    return { visitor };
  });

// ─── Log visitor entry/exit ───────────────────────────────────────────────────

const logVisitorEntry = authorized
  .input(
    z.object({
      organizationId: z.string(),
      visitorId: z.string(),
      loggedById: z.string(),
      action: z.enum(["entry", "exit"]),
    })
  )
  .route({ method: "POST", path: "/organizations/{organizationId}/visitors/{visitorId}/log" })
  .errors({
    VisitorNotFound: { status: 404, data: z.object({ message: z.string() }) },
    VisitorNotApproved: { status: 400, data: z.object({ message: z.string() }) },
  })
  .handler(async ({ input }) => {
    const visitor = await db.visitor.findFirst({
      where: { id: input.visitorId, organizationId: input.organizationId },
    });
    if (!visitor) {
      throw new ORPCError("VisitorNotFound", { data: { message: "Visitor not found." } });
    }
    if (visitor.status !== "approved") {
      throw new ORPCError("VisitorNotApproved", { data: { message: "Visitor has not been approved." } });
    }

    const log = await db.visitorLog.create({
      data: {
        visitorId: input.visitorId,
        loggedById: input.loggedById,
        action: input.action,
      },
    });

    // Auto-mark as exited when action is "exit"
    if (input.action === "exit") {
      await db.visitor.update({
        where: { id: input.visitorId },
        data: { status: "exited" },
      });
    }

    return { log };
  });

export { listVisitors, createVisitor, approveVisitor, rejectVisitor, logVisitorEntry };