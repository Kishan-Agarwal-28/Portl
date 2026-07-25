import { ORPCError } from "@orpc/server";
import type * as _Context from "@/lib/context";
import z from "zod";
import { authorized } from "@/middlewares/auth.middleware";
import { db } from "@/lib/db";

const TicketCategory = z.enum(["plumbing", "electrical", "security", "housekeeping", "general"]);
const TicketPriority = z.enum(["low", "medium", "high", "urgent"]);
const TicketStatus = z.enum(["open", "in_progress", "resolved", "closed"]);

// ─── List tickets ─────────────────────────────────────────────────────────────

const listTickets = authorized
  .input(
    z.object({
      organizationId: z.string(),
      status: TicketStatus.optional(),
      category: TicketCategory.optional(),
      raisedById: z.string().optional(),
    })
  )
  .route({ method: "GET", path: "/organizations/{organizationId}/helpdesk" })
  .handler(async ({ input }) => {
    const tickets = await db.helpdeskTicket.findMany({
      where: {
        organizationId: input.organizationId,
        ...(input.status ? { status: input.status } : {}),
        ...(input.category ? { category: input.category } : {}),
        ...(input.raisedById ? { raisedById: input.raisedById } : {}),
      },
      include: {
        raisedBy: { select: { user: { select: { name: true, image: true } } } },
        assignedTo: { select: { user: { select: { name: true } } } },
        flat: { select: { flatNumber: true, tower: { select: { name: true } } } },
        _count: { select: { comments: true } },
      },
      orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
    });
    return { tickets };
  });

// ─── Create ticket ────────────────────────────────────────────────────────────

const createTicket = authorized
  .input(
    z.object({
      organizationId: z.string(),
      memberId: z.string(),
      flatId: z.string(),
      title: z.string().min(1),
      description: z.string().min(1),
      category: TicketCategory.default("general"),
      priority: TicketPriority.default("medium"),
    })
  )
  .route({ method: "POST", path: "/organizations/{organizationId}/helpdesk" })
  .errors({
    MemberNotFound: { status: 403, data: z.object({ message: z.string() }) },
    FlatNotFound: { status: 404, data: z.object({ message: z.string() }) },
  })
  .handler(async ({ input }) => {
    const [member, flat] = await Promise.all([
      db.member.findFirst({ where: { id: input.memberId, organizationId: input.organizationId } }),
      db.flat.findFirst({ where: { id: input.flatId, organizationId: input.organizationId } }),
    ]);
    if (!member) {
      throw new ORPCError("MemberNotFound", { data: { message: "You are not a member of this organisation." } });
    }
    if (!flat) {
      throw new ORPCError("FlatNotFound", { data: { message: "Flat not found." } });
    }
    const ticket = await db.helpdeskTicket.create({
      data: {
        organizationId: input.organizationId,
        raisedById: input.memberId,
        flatId: input.flatId,
        title: input.title,
        description: input.description,
        category: input.category,
        priority: input.priority,
      },
      include: {
        raisedBy: { select: { user: { select: { name: true } } } },
        flat: { select: { flatNumber: true, tower: { select: { name: true } } } },
      },
    });
    return { ticket };
  });

// ─── Update ticket ────────────────────────────────────────────────────────────

const updateTicket = authorized
  .input(
    z.object({
      organizationId: z.string(),
      ticketId: z.string(),
      status: TicketStatus.optional(),
      assignedToId: z.string().nullable().optional(),
      priority: TicketPriority.optional(),
    })
  )
  .route({
    method: "PATCH",
    path: "/organizations/{organizationId}/helpdesk/{ticketId}",
  })
  .errors({
    TicketNotFound: { status: 404, data: z.object({ message: z.string() }) },
  })
  .handler(async ({ input }) => {
    const existing = await db.helpdeskTicket.findFirst({
      where: { id: input.ticketId, organizationId: input.organizationId },
    });
    if (!existing) {
      throw new ORPCError("TicketNotFound", { data: { message: "Ticket not found." } });
    }
    const ticket = await db.helpdeskTicket.update({
      where: { id: input.ticketId },
      data: {
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(input.assignedToId !== undefined ? { assignedToId: input.assignedToId } : {}),
        ...(input.priority !== undefined ? { priority: input.priority } : {}),
        ...(input.status === "resolved" ? { resolvedAt: new Date() } : {}),
      },
    });
    return { ticket };
  });

// ─── Add comment to ticket ────────────────────────────────────────────────────

const addComment = authorized
  .input(
    z.object({
      organizationId: z.string(),
      ticketId: z.string(),
      memberId: z.string(),
      content: z.string().min(1),
    })
  )
  .route({
    method: "POST",
    path: "/organizations/{organizationId}/helpdesk/{ticketId}/comments",
  })
  .errors({
    TicketNotFound: { status: 404, data: z.object({ message: z.string() }) },
  })
  .handler(async ({ input }) => {
    const existing = await db.helpdeskTicket.findFirst({
      where: { id: input.ticketId, organizationId: input.organizationId },
    });
    if (!existing) {
      throw new ORPCError("TicketNotFound", { data: { message: "Ticket not found." } });
    }
    const comment = await db.ticketComment.create({
      data: {
        ticketId: input.ticketId,
        memberId: input.memberId,
        content: input.content,
      },
      include: {
        member: { select: { user: { select: { name: true, image: true } } } },
      },
    });
    return { comment };
  });

// ─── List comments for a ticket ───────────────────────────────────────────────

const listComments = authorized
  .input(z.object({ organizationId: z.string(), ticketId: z.string() }))
  .route({
    method: "GET",
    path: "/organizations/{organizationId}/helpdesk/{ticketId}/comments",
  })
  .errors({
    TicketNotFound: { status: 404, data: z.object({ message: z.string() }) },
  })
  .handler(async ({ input }) => {
    const existing = await db.helpdeskTicket.findFirst({
      where: { id: input.ticketId, organizationId: input.organizationId },
    });
    if (!existing) {
      throw new ORPCError("TicketNotFound", { data: { message: "Ticket not found." } });
    }
    const comments = await db.ticketComment.findMany({
      where: { ticketId: input.ticketId },
      include: {
        member: { select: { user: { select: { name: true, image: true } } } },
      },
      orderBy: { createdAt: "asc" },
    });
    return { comments };
  });

export { listTickets, createTicket, updateTicket, addComment, listComments };