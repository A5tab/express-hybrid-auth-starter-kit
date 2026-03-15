export class ApiError extends Error {
  constructor(statusCode, message, options = {}) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = options.code ?? 'INTERNAL_ERROR';
    this.details = options.details ?? null;
    this.success = false;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class BadRequestError extends ApiError {
  constructor(message = 'Bad request', options = {}) {
    super(400, message, { code: 'BAD_REQUEST', ...options });
  }
}

export class UnauthorizedError extends ApiError {
  constructor(message = 'Unauthorized', options = {}) {
    super(401, message, { code: 'UNAUTHORIZED', ...options });
  }
}

export class ForbiddenError extends ApiError {
  constructor(message = 'Forbidden', options = {}) {
    super(403, message, { code: 'FORBIDDEN', ...options });
  }
}

export class NotFoundError extends ApiError {
  constructor(message = 'Not found', options = {}) {
    super(404, message, { code: 'NOT_FOUND', ...options });
  }
}

export class ConflictError extends ApiError {
  constructor(message = 'Conflict', options = {}) {
    super(409, message, { code: 'CONFLICT', ...options });
  }
}
