import { getToken } from "./auth";

export function hasAuthToken(): boolean {
  return Boolean(getToken());
}
