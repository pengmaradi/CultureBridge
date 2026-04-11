export function isApiError(err: unknown): err is {
  response: { status: number; data: Record<string, unknown> }
} {
  return typeof err === 'object' && err !== null && 'response' in err;
}

export function getApiErrorMessage(err: unknown, fallback = 'Something went wrong.'): string {
  if (isApiError(err)) {
    return (
      (err.response.data?.error as string) ||
      (err.response.data?.detail as string) ||
      fallback
    );
  }
  if (err instanceof Error) return err.message;
  return fallback;
}
