import { env } from '@env';
import { PrismaClient } from '../../generated/prisma/client';
import { PrismaPg } from "@prisma/adapter-pg";
import { logger } from '@/utils/logger';

declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

function buildClient(): PrismaClient {
  const client = new PrismaClient({
    adapter:new PrismaPg({
        connectionString: env.DATABASE_URL,
    }),
    log:[
      { emit: 'event', level: 'query' },
      { emit: 'event', level: 'warn' },
      { emit: 'event', level: 'error' },
    ],
  });

  if (process.env.NODE_ENV !== 'production') {
    client.$on('query', (e) => {
      logger.debug(
        { query: e.query, params: e.params, durationMs: e.duration },
        'prisma:query',
      );
    });
  }

  client.$on('warn', (e) => {
    logger.warn({ message: e.message, target: e.target }, 'prisma:warn');
  });

  client.$on('error', (e) => {
    logger.error({ message: e.message, target: e.target }, 'prisma:error');
  });

  return client;
}

export const db = globalThis.__prisma ?? buildClient();

if (process.env.NODE_ENV !== 'production') {
  globalThis.__prisma = db;
}

export type Database = typeof db;