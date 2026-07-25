import { logger } from '@/utils/logger';

export class AppError extends Error {
  constructor(
    public override readonly message: string,
    public readonly code: string,
    public readonly statusCode: number = 500,
    public readonly meta?: Record<string, unknown>,
  ) {
    super(message);
    this.name = this.constructor.name;
    if (Error.captureStackTrace) Error.captureStackTrace(this, this.constructor);
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, id?: string) {
    super(
      id ? `${resource} with id "${id}" not found` : `${resource} not found`,
      'NOT_FOUND',
      404,
    );
  }
}

export class ForbiddenError extends AppError {
  constructor(permission?: string) {
    super(
      permission ? `Missing permission: ${permission}` : 'Access denied',
      'FORBIDDEN',
      403,
    );
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required') {
    super(message, 'UNAUTHORIZED', 401);
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 'CONFLICT', 409);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, meta?: Record<string, unknown>) {
    super(message, 'VALIDATION_ERROR', 400, meta);
  }
}

export class ExternalServiceError extends AppError {
  constructor(service: string, detail?: string) {
    super(
      `${service} error${detail ? `: ${detail}` : ''}`,
      'EXTERNAL_SERVICE_ERROR',
      502,
    );
  }
}

export class RateLimitError extends AppError {
  constructor(retryAfterSeconds?: number) {
    super('Too many requests', 'RATE_LIMITED', 429, { retryAfterSeconds });
  }
}
interface PrismaLikeError {
  code: string;
  meta?: Record<string, unknown>;
  message: string;
  name: string;
}

function isPrismaKnownError(e: unknown): e is PrismaLikeError {
  return (
    typeof e === 'object' &&
    e !== null &&
    'code' in e &&
    typeof (e as { code: unknown }).code === 'string' &&
    (e as { name?: string }).name === 'PrismaClientKnownRequestError'
  );
}

function isPrismaValidationError(e: unknown): boolean {
  return (
    typeof e === 'object' &&
    e !== null &&
    (e as { name?: string }).name === 'PrismaClientValidationError'
  );
}

export function handlePrismaError(error: unknown): never {
  if (isPrismaKnownError(error)) {
    const { code, meta } = error;

    switch (code) {
      case 'P2002': {
        const fields = (meta?.target as string[] | undefined)?.join(', ') ?? 'field';
        throw new ConflictError(`A record with this ${fields} already exists`);
      }
      case 'P2025':
        throw new NotFoundError('Record');
      case 'P2003': {
        const field = (meta?.field_name as string | undefined) ?? 'relation';
        throw new ConflictError(`Referenced ${field} does not exist or was already deleted`);
      }
      case 'P2000': {
        const column = (meta?.column_name as string | undefined) ?? 'field';
        throw new ValidationError(`Value too long for field: ${column}`);
      }
      case 'P2014':
        throw new ConflictError('This change would violate a required relation');
      case 'P2034':
        throw new ConflictError('Transaction conflict — please retry');
      default:
        logger.error({ prismaCode: code, meta }, 'Unhandled Prisma error code');
        throw new AppError('Database operation failed', 'DB_ERROR');
    }
  }

  if (isPrismaValidationError(error)) {
    logger.error({ error }, 'Prisma validation error — malformed query');
    throw new ValidationError('Invalid data shape for database operation');
  }

  throw error;
}

export function isAppError(e: unknown): e is AppError {
  return e instanceof AppError;
}

export function isNotFound(e: unknown): e is NotFoundError {
  return e instanceof NotFoundError;
}