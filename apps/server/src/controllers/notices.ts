import { ORPCError } from "@orpc/server";
import type * as _Context from "@/lib/context";
import z from "zod";
import { authorized } from "@/middlewares/auth.middleware";
import { db } from "@/lib/db";

const NoticeCategory = z.enum(["general", "maintenance", "event", "emergency"]);

// ─── List notices ─────────────────────────────────────────────────────────────

const listNotices = authorized
  .input(
    z.object({
      organizationId: z.string(),
      category: NoticeCategory.optional(),
      limit: z.number().int().min(1).max(100).default(20),
      cursor: z.string().optional(), // createdAt ISO string for pagination
    })
  )
  .route({ method: "GET", path: "/organizations/{organizationId}/notices" })
  .errors({
    OrganizationNotFound: {
      status: 404,
      data: z.object({ message: z.string() }),
    },
  })
  .handler(async ({ input }) => {
    const notices = await db.notice.findMany({
      where: {
        organizationId: input.organizationId,
        ...(input.category ? { category: input.category } : {}),
        ...(input.cursor
          ? { createdAt: { lt: new Date(input.cursor) } }
          : {}),
      },
      include: {
        createdBy: { select: { user: { select: { name: true, image: true } } } },
      },
      orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
      take: input.limit,
    });

    const nextCursor =
      notices.length === input.limit
        ? notices[notices.length - 1].createdAt.toISOString()
        : null;

    return { notices, nextCursor };
  });

// ─── Create notice ────────────────────────────────────────────────────────────

const createNotice = authorized
  .input(
    z.object({
      organizationId: z.string(),
      memberId: z.string(),
      title: z.string().min(1),
      content: z.string().min(1),
      category: NoticeCategory.default("general"),
      isPinned: z.boolean().default(false),
      publishedAt: z.string().datetime().optional(),
      expiresAt: z.string().datetime().optional(),
    })
  )
  .route({ method: "POST", path: "/organizations/{organizationId}/notices" })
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

    const notice = await db.notice.create({
      data: {
        organizationId: input.organizationId,
        createdById: input.memberId,
        title: input.title,
        content: input.content,
        category: input.category,
        isPinned: input.isPinned,
        publishedAt: input.publishedAt ? new Date(input.publishedAt) : new Date(),
        expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
      },
      include: {
        createdBy: { select: { user: { select: { name: true } } } },
      },
    });
    return { notice };
  });

// ─── Update notice ────────────────────────────────────────────────────────────

const updateNotice = authorized
  .input(
    z.object({
      organizationId: z.string(),
      noticeId: z.string(),
      title: z.string().min(1).optional(),
      content: z.string().min(1).optional(),
      category: NoticeCategory.optional(),
      isPinned: z.boolean().optional(),
      expiresAt: z.string().datetime().nullable().optional(),
    })
  )
  .route({
    method: "PATCH",
    path: "/organizations/{organizationId}/notices/{noticeId}",
  })
  .errors({
    NoticeNotFound: {
      status: 404,
      data: z.object({ message: z.string() }),
    },
  })
  .handler(async ({ input }) => {
    const existing = await db.notice.findFirst({
      where: { id: input.noticeId, organizationId: input.organizationId },
    });
    if (!existing) {
      throw new ORPCError("NoticeNotFound", {
        data: { message: "Notice not found." },
      });
    }
    const notice = await db.notice.update({
      where: { id: input.noticeId },
      data: {
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.content !== undefined ? { content: input.content } : {}),
        ...(input.category !== undefined ? { category: input.category } : {}),
        ...(input.isPinned !== undefined ? { isPinned: input.isPinned } : {}),
        ...(input.expiresAt !== undefined
          ? { expiresAt: input.expiresAt ? new Date(input.expiresAt) : null }
          : {}),
      },
    });
    return { notice };
  });

// ─── Delete notice ────────────────────────────────────────────────────────────

const deleteNotice = authorized
  .input(z.object({ organizationId: z.string(), noticeId: z.string() }))
  .route({
    method: "DELETE",
    path: "/organizations/{organizationId}/notices/{noticeId}",
  })
  .errors({
    NoticeNotFound: {
      status: 404,
      data: z.object({ message: z.string() }),
    },
  })
  .handler(async ({ input }) => {
    const existing = await db.notice.findFirst({
      where: { id: input.noticeId, organizationId: input.organizationId },
    });
    if (!existing) {
      throw new ORPCError("NoticeNotFound", { data: { message: "Notice not found." } });
    }
    await db.notice.delete({ where: { id: input.noticeId } });
    return { success: true };
  });

export { listNotices, createNotice, updateNotice, deleteNotice };