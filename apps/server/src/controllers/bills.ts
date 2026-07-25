import { ORPCError } from "@orpc/server";
import type * as _Context from "@/lib/context";
import z from "zod";
import { authorized } from "@/middlewares/auth.middleware";
import { db } from "@/lib/db";

// ─── Get billing stats (collection summary) ───────────────────────────────────

const getBillStats = authorized
  .input(z.object({ organizationId: z.string() }))
  .route({ method: "GET", path: "/organizations/{organizationId}/bills/stats" })
  .handler(async ({ input }) => {
    const [totalLineItems, paidLineItems] = await Promise.all([
      db.billLineItem.aggregate({
        where: { bill: { organizationId: input.organizationId } },
        _sum: { amount: true },
        _count: true,
      }),
      db.billLineItem.aggregate({
        where: {
          bill: { organizationId: input.organizationId },
          status: "paid",
        },
        _sum: { amount: true },
        _count: true,
      }),
    ]);

    const totalAmount = Number(totalLineItems._sum.amount ?? 0);
    const collectedAmount = Number(paidLineItems._sum.amount ?? 0);
    const totalCount = totalLineItems._count;
    const paidCount = paidLineItems._count;
    const pendingCount = totalCount - paidCount;
    const collectionPercent = totalAmount > 0
      ? Math.round((collectedAmount / totalAmount) * 100)
      : 0;

    return {
      totalAmount,
      collectedAmount,
      pendingAmount: totalAmount - collectedAmount,
      totalCount,
      paidCount,
      pendingCount,
      collectionPercent,
    };
  });

// ─── List bills ───────────────────────────────────────────────────────────────

const listBills = authorized
  .input(
    z.object({
      organizationId: z.string(),
      type: z.enum(["maintenance", "utility", "special"]).optional(),
    })
  )
  .route({ method: "GET", path: "/organizations/{organizationId}/bills" })
  .handler(async ({ input }) => {
    const bills = await db.bill.findMany({
      where: {
        organizationId: input.organizationId,
        ...(input.type ? { type: input.type } : {}),
      },
      include: {
        createdBy: { select: { user: { select: { name: true } } } },
        _count: { select: { lineItems: true, payments: true } },
        lineItems: {
          select: { status: true, amount: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Compute collection status per bill
    const billsWithStatus = bills.map((bill) => {
      const total = bill.lineItems.length;
      const paid = bill.lineItems.filter((li) => li.status === "paid").length;
      const totalAmount = bill.lineItems.reduce(
        (sum, li) => sum + Number(li.amount),
        0
      );
      const collectedAmount = bill.lineItems
        .filter((li) => li.status === "paid")
        .reduce((sum, li) => sum + Number(li.amount), 0);

      return {
        ...bill,
        lineItems: undefined, // strip raw line items from response
        collectionStatus: { total, paid, pending: total - paid, totalAmount, collectedAmount },
      };
    });

    return { bills: billsWithStatus };
  });

// ─── Get a single bill with line items ───────────────────────────────────────

const getBill = authorized
  .input(z.object({ organizationId: z.string(), billId: z.string() }))
  .route({ method: "GET", path: "/organizations/{organizationId}/bills/{billId}" })
  .errors({
    BillNotFound: { status: 404, data: z.object({ message: z.string() }) },
  })
  .handler(async ({ input }) => {
    const bill = await db.bill.findFirst({
      where: { id: input.billId, organizationId: input.organizationId },
      include: {
        createdBy: { select: { user: { select: { name: true } } } },
        lineItems: {
          include: {
            flat: {
              select: {
                flatNumber: true,
                tower: { select: { name: true } },
              },
            },
          },
          orderBy: { createdAt: "asc" },
        },
        payments: {
          include: {
            paidBy: { select: { user: { select: { name: true } } } },
          },
          orderBy: { paidAt: "desc" },
        },
      },
    });
    if (!bill) {
      throw new ORPCError("BillNotFound", { data: { message: "Bill not found." } });
    }
    return { bill };
  });

// ─── Create bill ──────────────────────────────────────────────────────────────

const createBill = authorized
  .input(
    z.object({
      organizationId: z.string(),
      memberId: z.string(),
      title: z.string().min(1),
      description: z.string().optional(),
      type: z.enum(["maintenance", "utility", "special"]).default("maintenance"),
      dueDate: z.string().datetime(),
      totalAmount: z.number().positive(),
      splitStrategy: z.enum(["evenly", "per_flat", "custom"]).default("evenly"),
      // For evenly split: omit flatIds to split across all flats,
      // or pass a subset of flatIds
      flatIds: z.array(z.string()).optional(),
      // For custom split: flatAmounts overrides even split
      flatAmounts: z.record(z.string(), z.number()).optional(),
    })
  )
  .route({ method: "POST", path: "/organizations/{organizationId}/bills" })
  .errors({
    MemberNotFound: { status: 403, data: z.object({ message: z.string() }) },
    NoFlatsFound: { status: 400, data: z.object({ message: z.string() }) },
  })
  .handler(async ({ input }) => {
    const member = await db.member.findFirst({
      where: { id: input.memberId, organizationId: input.organizationId },
    });
    if (!member) {
      throw new ORPCError("MemberNotFound", { data: { message: "Member not found." } });
    }

    // Resolve target flats
    const targetFlats = await db.flat.findMany({
      where: {
        organizationId: input.organizationId,
        ...(input.flatIds?.length ? { id: { in: input.flatIds } } : {}),
      },
      select: { id: true },
    });

    if (targetFlats.length === 0) {
      throw new ORPCError("NoFlatsFound", {
        data: { message: "No flats found for this bill." },
      });
    }

    const evenAmount = input.totalAmount / targetFlats.length;

    const bill = await db.bill.create({
      data: {
        organizationId: input.organizationId,
        createdById: input.memberId,
        title: input.title,
        description: input.description,
        type: input.type,
        dueDate: new Date(input.dueDate),
        totalAmount: input.totalAmount,
        splitStrategy: input.splitStrategy,
        lineItems: {
          create: targetFlats.map((flat) => ({
            flatId: flat.id,
            amount:
              input.splitStrategy === "custom" && input.flatAmounts?.[flat.id]
                ? input.flatAmounts[flat.id]
                : evenAmount,
            dueDate: new Date(input.dueDate),
          })),
        },
      },
      include: {
        _count: { select: { lineItems: true } },
      },
    });

    return { bill };
  });

// ─── Record a payment ─────────────────────────────────────────────────────────

const recordPayment = authorized
  .input(
    z.object({
      organizationId: z.string(),
      billId: z.string(),
      flatId: z.string(),
      paidById: z.string(),
      amount: z.number().positive(),
      method: z.enum(["upi", "card", "cash", "netbanking"]).optional(),
      transactionId: z.string().optional(),
    })
  )
  .route({ method: "POST", path: "/organizations/{organizationId}/bills/{billId}/payments" })
  .errors({
    BillNotFound: { status: 404, data: z.object({ message: z.string() }) },
    LineItemNotFound: { status: 404, data: z.object({ message: z.string() }) },
    AlreadyPaid: { status: 409, data: z.object({ message: z.string() }) },
  })
  .handler(async ({ input }) => {
    const bill = await db.bill.findFirst({
      where: { id: input.billId, organizationId: input.organizationId },
    });
    if (!bill) {
      throw new ORPCError("BillNotFound", { data: { message: "Bill not found." } });
    }

    const lineItem = await db.billLineItem.findUnique({
      where: { billId_flatId: { billId: input.billId, flatId: input.flatId } },
    });
    if (!lineItem) {
      throw new ORPCError("LineItemNotFound", { data: { message: "No bill line item for this flat." } });
    }
    if (lineItem.status === "paid") {
      throw new ORPCError("AlreadyPaid", { data: { message: "This flat has already paid this bill." } });
    }

    const [payment] = await db.$transaction([
      db.payment.create({
        data: {
          billId: input.billId,
          flatId: input.flatId,
          paidById: input.paidById,
          amount: input.amount,
          method: input.method,
          transactionId: input.transactionId,
        },
      }),
      db.billLineItem.update({
        where: { billId_flatId: { billId: input.billId, flatId: input.flatId } },
        data: { status: "paid" },
      }),
    ]);

    return { payment };
  });

export { getBillStats, listBills, getBill, createBill, recordPayment };