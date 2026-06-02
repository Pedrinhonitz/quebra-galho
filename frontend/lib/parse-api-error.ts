export function parseApiError(data: { message?: string | string[] }): string {
  const message = data.message;
  if (Array.isArray(message)) {
    return message[0] ?? 'Ocorreu um erro';
  }
  if (typeof message === 'string') {
    return message;
  }
  return 'Ocorreu um erro';
}
