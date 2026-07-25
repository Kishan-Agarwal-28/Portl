import { os as ORPCOS } from '@orpc/server'
import type{ RequestHeadersPluginContext } from '@orpc/server/plugins'

export interface ORPCContext extends RequestHeadersPluginContext {}

export const os = ORPCOS.$context<ORPCContext>()