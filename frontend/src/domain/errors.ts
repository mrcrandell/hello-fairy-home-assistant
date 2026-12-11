/** Home Assistant WebSocket errors are plain objects, rather than Error instances. */
export function errorMessage(error: unknown, fallback = 'Command failed'): string {
  if (typeof error === 'string' && error.trim()) return error;
  if (error && typeof error === 'object') {
    const { message, code } = error as { message?: unknown; code?: unknown };
    if (typeof message === 'string' && message.trim()) return message;
    if (typeof code === 'string' && code.trim()) return code;
  }
  return fallback;
}
