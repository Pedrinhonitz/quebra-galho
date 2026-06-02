export function getServerApiBaseUrl(): string {
  if (process.env.API_URL) {
    return process.env.API_URL;
  }
  const publicUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
  if (publicUrl === 'http://localhost:3001') {
    return 'http://backend:3000';
  }
  return publicUrl;
}

export function getClientApiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
}
