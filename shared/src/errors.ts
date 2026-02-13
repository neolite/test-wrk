export class AppError extends Error {
  constructor(
    public readonly httpStatus: number,
    public readonly error_code: number,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
  }
}

export function toErrorResponse(err: unknown) {
  if (err instanceof AppError) {
    return {
      status: err.httpStatus,
      body: { ok: false, error_code: err.error_code, message: err.message, details: err.details },
    };
  }
  return {
    status: 500,
    body: { ok: false, error_code: 1500, message: "Internal error" },
  };
}