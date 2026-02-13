export class AppError extends Error {
  public readonly httpStatus: number;
  public readonly error_code: number;
  public readonly details?: unknown;

  constructor(
    httpStatus: number,
    error_code: number,
    message: string,
    details?: unknown,
  ) {
    super(message);
    this.httpStatus = httpStatus;
    this.error_code = error_code;
    this.details = details;
  }
}

export function toErrorResponse(err: unknown) {
  if (err instanceof AppError) {
    return {
      status: err.httpStatus,
      body: { ok: false, error_code: err.error_code, message: err.message },
    };
  }
  return {
    status: 500,
    body: { ok: false, error_code: 1500, message: "Internal error" },
  };
}
