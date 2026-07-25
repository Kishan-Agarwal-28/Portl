import { createTanstackQueryUtils } from '@orpc/tanstack-query'
import { createORPCClient, onError } from '@orpc/client'
import { RPCLink } from '@orpc/client/fetch'
import type { RouterClient } from '@orpc/server'
import type { AppRouter } from '@repo/server/src/routes'
import { authClient } from './auth-client'

const link = new RPCLink({
  url: 'https://7e92-115-240-90-130.ngrok-free.app/rpc',

  headers: () => {
      const cookies = authClient.getCookie(); 
       console.log('[auth] cookies:', cookies);
       
    return {
      'ngrok-skip-browser-warning': 'true',
      "Cookie": cookies,
    }
  },

  async fetch(request, init) {
    const isGetOrHead = ['GET', 'HEAD'].includes(request.method.toUpperCase())

    return globalThis.fetch(request.url, {
      method: request.method,
      headers: Object.fromEntries(request.headers.entries()),
      ...(!isGetOrHead && { body: await request.text() }),
      ...init,
        credentials: 'omit',
      signal: undefined, // RN's AbortSignal is broken — misfires and kills the request
    })
  },

  interceptors: [
    onError((error) => {
      console.error('[orpc] error:', error)
    }),
  ],
})

const client: RouterClient<AppRouter> = createORPCClient(link)
export const orpc = createTanstackQueryUtils(client)