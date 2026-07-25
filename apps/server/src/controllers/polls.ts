import { ORPCError } from "@orpc/server";
import type * as _Context from "@/lib/context";
import z from "zod";
import { authorized } from "@/middlewares/auth.middleware";
import { db } from "@/lib/db";

// ─── List polls ───────────────────────────────────────────────────────────────

const listPolls = authorized
  .input(
    z.object({
      organizationId: z.string(),
      status: z.enum(["active", "closed"]).optional(),
    })
  )
  .route({ method: "GET", path: "/organizations/{organizationId}/polls" })
  .handler(async ({ input }) => {
    const polls = await db.poll.findMany({
      where: {
        organizationId: input.organizationId,
        ...(input.status ? { status: input.status } : {}),
      },
      include: {
        createdBy: { select: { user: { select: { name: true } } } },
        options: {
          include: { _count: { select: { votes: true } } },
        },
        _count: { select: { votes: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return { polls };
  });

// ─── Create poll ──────────────────────────────────────────────────────────────

const createPoll = authorized
  .input(
    z.object({
      organizationId: z.string(),
      memberId: z.string(),
      title: z.string().min(1),
      description: z.string().optional(),
      options: z.array(z.string().min(1)).min(2, "At least 2 options required"),
      isMultiChoice: z.boolean().default(false),
      endsAt: z.string().datetime().optional(),
    })
  )
  .route({ method: "POST", path: "/organizations/{organizationId}/polls" })
  .errors({
    MemberNotFound: {
      status: 403,
      data: z.object({ message: z.string() }),
    },
  })
  .handler(async ({ input }) => {
    const member = await db.member.findFirst({
      where: { id: input.memberId, organizationId: input.organizationId },
    });
    if (!member) {
      throw new ORPCError("MemberNotFound", {
        data: { message: "You are not a member of this organisation." },
      });
    }

    const poll = await db.poll.create({
      data: {
        organizationId: input.organizationId,
        createdById: input.memberId,
        title: input.title,
        description: input.description,
        isMultiChoice: input.isMultiChoice,
        endsAt: input.endsAt ? new Date(input.endsAt) : null,
        options: {
          create: input.options.map((text) => ({ text })),
        },
      },
      include: {
        options: true,
      },
    });
    return { poll };
  });

// ─── Vote on a poll ───────────────────────────────────────────────────────────

const votePoll = authorized
  .input(
    z.object({
      organizationId: z.string(),
      pollId: z.string(),
      memberId: z.string(),
      optionIds: z.array(z.string()).min(1),
    })
  )
  .route({ method: "POST", path: "/organizations/{organizationId}/polls/{pollId}/vote" })
  .errors({
    PollNotFound: { status: 404, data: z.object({ message: z.string() }) },
    PollClosed: { status: 400, data: z.object({ message: z.string() }) },
    AlreadyVoted: { status: 409, data: z.object({ message: z.string() }) },
    InvalidOptions: { status: 400, data: z.object({ message: z.string() }) },
  })
  .handler(async ({ input }) => {
    const poll = await db.poll.findFirst({
      where: { id: input.pollId, organizationId: input.organizationId },
      include: { options: true },
    });
    if (!poll) {
      throw new ORPCError("PollNotFound", { data: { message: "Poll not found." } });
    }
    if (poll.status === "closed" || (poll.endsAt && poll.endsAt < new Date())) {
      throw new ORPCError("PollClosed", { data: { message: "This poll is no longer accepting votes." } });
    }
    if (!poll.isMultiChoice && input.optionIds.length > 1) {
      throw new ORPCError("InvalidOptions", {
        data: { message: "This poll only allows one option." },
      });
    }
    // Check valid option IDs
    const validIds = new Set(poll.options.map((o) => o.id));
    const allValid = input.optionIds.every((id) => validIds.has(id));
    if (!allValid) {
      throw new ORPCError("InvalidOptions", { data: { message: "One or more options are invalid." } });
    }
    // Check for existing vote
    const existingVote = await db.pollVote.findFirst({
      where: { pollId: input.pollId, memberId: input.memberId },
    });
    if (existingVote) {
      throw new ORPCError("AlreadyVoted", {
        data: { message: "You have already voted on this poll." },
      });
    }

    await db.pollVote.createMany({
      data: input.optionIds.map((optionId) => ({
        pollId: input.pollId,
        optionId,
        memberId: input.memberId,
      })),
    });
    return { success: true };
  });

// ─── Close poll ───────────────────────────────────────────────────────────────

const closePoll = authorized
  .input(z.object({ organizationId: z.string(), pollId: z.string() }))
  .route({ method: "PATCH", path: "/organizations/{organizationId}/polls/{pollId}/close" })
  .errors({
    PollNotFound: { status: 404, data: z.object({ message: z.string() }) },
  })
  .handler(async ({ input }) => {
    const existing = await db.poll.findFirst({
      where: { id: input.pollId, organizationId: input.organizationId },
    });
    if (!existing) {
      throw new ORPCError("PollNotFound", { data: { message: "Poll not found." } });
    }
    const poll = await db.poll.update({
      where: { id: input.pollId },
      data: { status: "closed" },
    });
    return { poll };
  });

// ─── Delete poll ──────────────────────────────────────────────────────────────

const deletePoll = authorized
  .input(z.object({ organizationId: z.string(), pollId: z.string() }))
  .route({ method: "DELETE", path: "/organizations/{organizationId}/polls/{pollId}" })
  .errors({
    PollNotFound: { status: 404, data: z.object({ message: z.string() }) },
  })
  .handler(async ({ input }) => {
    const existing = await db.poll.findFirst({
      where: { id: input.pollId, organizationId: input.organizationId },
    });
    if (!existing) {
      throw new ORPCError("PollNotFound", { data: { message: "Poll not found." } });
    }
    await db.poll.delete({ where: { id: input.pollId } });
    return { success: true };
  });

export { listPolls, createPoll, votePoll, closePoll, deletePoll };