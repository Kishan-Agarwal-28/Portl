import { ORPCError } from "@orpc/server"
import { auth } from "@/lib/auth"
import { os } from "@/lib/context"
import type * as _Context from '../lib/context' 

export const authMiddleware = os.middleware(async ({ context, next }) => {
  const sessionData = await auth.api.getSession({
    headers: context.reqHeaders ?? new Headers(), 
  })

  if (!sessionData?.session || !sessionData?.user) {
    throw new ORPCError('UNAUTHORIZED')
  }
  return next({
    context: {
      session: sessionData.session,
      user: sessionData.user
    },
  })
})
export const authorized = os.use(authMiddleware)