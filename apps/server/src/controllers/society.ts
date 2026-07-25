import { ORPCError } from "@orpc/server";
import type * as _Context from '@/lib/context' 
import z from "zod";
import { authorized } from "@/middlewares/auth.middleware";
import { db } from "@/lib/db";

const getSocietyMembersCountAndOwner = authorized
  .input(z.object({ id: z.string() }))
  .route({
    method: "GET",
    path: "/organizations/{id}/members-count",
  })
  .errors({
    OrganizationNotFound: {
      status: 404,
      data: z.object({
        message: z.string(),
        requestedId: z.string(),
      }),
    },
    InsufficientPermissions: {
      status: 403,
      data: z.object({
        message: z.string(),
        requiredRole: z.string(),
      }),
    },
  })
  .handler(async ({ input}) => {
    const organization = await db.organization.findUnique({
      where: {
        id: input.id,
      },
      select: {
        id: true,
        name: true,
		logo:true,
		address:true,
        _count: {
          select: {
            members: true,
          },
        },
        members: {
          where: {
            role: "owner", 
          },
          include: {
            user: true,
          },
          take: 1, 
        },
      },
    });
    if (!organization) {
      throw new ORPCError("OrganizationNotFound", {
        data: {
          message: "This society does not exist.",
          requestedId: input.id,
        },
      });
    }
    return {
      organizationId: organization.id,
      organizationName: organization.name,
      membersCount: organization._count.members,
      organizationAddress: organization.address,
      owner: organization.members[0]?.user || null,
    };
  });



export {
  getSocietyMembersCountAndOwner
}