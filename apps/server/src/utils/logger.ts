import { env } from "@env";
import pino from "pino";

export const logger = pino({
  level: env.LOG_LEVEL ?? (env.ENV === 'development' ? 'debug' : 'info'),
  ...(env.ENV === 'development' && {
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'SYS:standard',
        ignore: 'pid,hostname,service,env,reqId',
        singleLine: true, 
        messageFormat: '{msg}',
      },
    },
  }),
  base: { service: 'portl-api', env: env.ENV },
  timestamp: pino.stdTimeFunctions.isoTime,
  redact: {
    paths: [
      '*.password',
      '*.token',
      '*.qrCode',
      '*.razorpayPaymentLinkUrl',
      '*.razorpayPaymentLinkShortUrl',
      '*.accessToken',
      '*.refreshToken',
      '*.idToken',
      '*.privateKey',
    ],
    censor: '[REDACTED]',
  },
  serializers: {
    err: pino.stdSerializers.err,
    error: pino.stdSerializers.err,
    req: (request) => ({
      method: request.method,
      url: request.url,
    }),
    res: (reply) => ({
      statusCode: reply.statusCode,
    }),
  },
});

export type Logger = typeof logger;