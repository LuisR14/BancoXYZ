import { isAxiosError } from 'axios';

export type ApiErrorKind = 'unauthorized' | 'invalid-request' | 'network' | 'unknown';

export class ApiError extends Error {
  constructor(
    readonly kind: ApiErrorKind,
    options?: ErrorOptions,
  ) {
    super(`API error: ${kind}`, options);
    this.name = 'ApiError';
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (!isAxiosError(error)) return new ApiError('unknown', { cause: error });
  if (!error.response) return new ApiError('network', { cause: error });

  switch (error.response.status) {
    case 400:
      return new ApiError('invalid-request', { cause: error });
    case 401:
      return new ApiError('unauthorized', { cause: error });
    default:
      return new ApiError('unknown', { cause: error });
  }
}
