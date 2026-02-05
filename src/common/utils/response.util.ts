export function createAppResponse<T>(
  data: T,
  message?: string,
  meta?: Record<string, any>,
) {
  return {
    success: true,
    message,
    data,
    meta,
  } as const;
}
