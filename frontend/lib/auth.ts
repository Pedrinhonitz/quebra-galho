export type UserRole = 'CLIENT' | 'PROVIDER';

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
};

export type LoginResponse = {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
};

export const ACCESS_COOKIE = 'access_token';
export const REFRESH_COOKIE = 'refresh_token';
export const ROLE_COOKIE = 'user_role';

export function roleHomePath(role: UserRole): string {
  return role === 'CLIENT' ? '/cliente/buscar' : '/prestador/servicos';
}
