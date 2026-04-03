const ACCESS_TOKEN_STORAGE_KEY = 'access_token';
const ACCESS_TOKEN_COOKIE_KEY = 'umirhakaton_auth';
const ONE_WEEK_IN_SECONDS = 60 * 60 * 24 * 7;

export function getAccessToken(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }

  return localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
}

export function setAccessToken(token: string): void {
  if (typeof window === 'undefined') {
    return;
  }

  localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, token);
  document.cookie = `${ACCESS_TOKEN_COOKIE_KEY}=${encodeURIComponent(token)}; Path=/; Max-Age=${ONE_WEEK_IN_SECONDS}; SameSite=Lax`;
}

export function clearAccessToken(): void {
  if (typeof window === 'undefined') {
    return;
  }

  localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
  document.cookie = `${ACCESS_TOKEN_COOKIE_KEY}=; Path=/; Max-Age=0; SameSite=Lax`;
}

export const authCookieName = ACCESS_TOKEN_COOKIE_KEY;
