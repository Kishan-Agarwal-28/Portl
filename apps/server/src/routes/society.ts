import { getSocietyMembersCountAndOwner } from "@/controllers/society";
import type * as _Context from '@/lib/context' 
export const societyRouter = {
    getSocietyMembersCountAndOwner: getSocietyMembersCountAndOwner
} as const
export type SocietyRouter = typeof societyRouter;