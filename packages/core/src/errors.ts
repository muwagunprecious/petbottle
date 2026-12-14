/** Domain error carrying an HTTP status and a stable machine-readable code. */
export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const Errors = {
  badRequest: (message = 'Invalid request.', details?: unknown) => new AppError(400, 'BAD_REQUEST', message, details),
  validation: (details: unknown) => new AppError(422, 'VALIDATION_ERROR', 'Some fields are invalid.', details),
  unauthorized: (message = 'Please sign in to continue.') => new AppError(401, 'UNAUTHORIZED', message),
  forbidden: (message = 'You do not have permission to perform this action.') => new AppError(403, 'FORBIDDEN', message),
  notFound: (what = 'Resource') => new AppError(404, 'NOT_FOUND', `${what} not found.`),
  conflict: (code: string, message: string, details?: unknown) => new AppError(409, code, message, details),
  rateLimited: (retryAfterSec: number) =>
    new AppError(429, 'RATE_LIMITED', 'Too many requests. Please slow down and try again shortly.', { retryAfterSec }),
  unavailable: (message = 'Service temporarily unavailable. Please try again.') => new AppError(503, 'UNAVAILABLE', message),
  provider: (message = 'The payment provider could not process this request. Please try again.') =>
    new AppError(502, 'PAYMENT_PROVIDER_ERROR', message),
};
