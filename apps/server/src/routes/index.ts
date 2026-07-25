import { getSocietyMembersCountAndOwner } from "@/controllers/society";
import { listMembers, getMember, updateMemberRole, assignFlat } from "@/controllers/members";
import { listNotices, createNotice, updateNotice, deleteNotice } from "@/controllers/notices";
import { listPolls, createPoll, votePoll, closePoll, deletePoll } from "@/controllers/polls";
import { listTickets, createTicket, updateTicket, addComment, listComments } from "@/controllers/helpdesk";
import { getBillStats, listBills, getBill, createBill, recordPayment } from "@/controllers/bills";
import { listVisitors, createVisitor, approveVisitor, rejectVisitor, logVisitorEntry } from "@/controllers/visitors";
import { listStaff, createStaff, updateStaff, deleteStaff } from "@/controllers/staff";
import { listTowers, createTower, listFlats, createFlat, bulkCreateFlats } from "@/controllers/towers";
import { listAmenities, createAmenity, updateAmenity, bookAmenity, listBookings } from "@/controllers/amenities";

export const router = {
  // ── Society ────────────────────────────────────────────────────────────────
  society: {
    getSocietyMembersCountAndOwner,
  },

  // ── Members ────────────────────────────────────────────────────────────────
  members: {
    list: listMembers,
    get: getMember,
    updateRole: updateMemberRole,
    assignFlat,
  },

  // ── Notices ────────────────────────────────────────────────────────────────
  notices: {
    list: listNotices,
    create: createNotice,
    update: updateNotice,
    delete: deleteNotice,
  },

  // ── Polls ──────────────────────────────────────────────────────────────────
  polls: {
    list: listPolls,
    create: createPoll,
    vote: votePoll,
    close: closePoll,
    delete: deletePoll,
  },

  // ── Helpdesk ───────────────────────────────────────────────────────────────
  helpdesk: {
    list: listTickets,
    create: createTicket,
    update: updateTicket,
    addComment,
    listComments,
  },

  // ── Bills ──────────────────────────────────────────────────────────────────
  bills: {
    stats: getBillStats,
    list: listBills,
    get: getBill,
    create: createBill,
    recordPayment,
  },

  // ── Visitors ───────────────────────────────────────────────────────────────
  visitors: {
    list: listVisitors,
    create: createVisitor,
    approve: approveVisitor,
    reject: rejectVisitor,
    logEntry: logVisitorEntry,
  },

  // ── Staff ──────────────────────────────────────────────────────────────────
  staff: {
    list: listStaff,
    create: createStaff,
    update: updateStaff,
    delete: deleteStaff,
  },

  // ── Towers & Flats ─────────────────────────────────────────────────────────
  towers: {
    list: listTowers,
    create: createTower,
  },
  flats: {
    list: listFlats,
    create: createFlat,
    bulkCreate: bulkCreateFlats,
  },

  // ── Amenities ──────────────────────────────────────────────────────────────
  amenities: {
    list: listAmenities,
    create: createAmenity,
    update: updateAmenity,
    book: bookAmenity,
    listBookings,
  },
};

export type AppRouter = typeof router;