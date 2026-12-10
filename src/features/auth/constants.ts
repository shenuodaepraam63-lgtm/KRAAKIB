/** Synthetic email domain for username-based admin logins. */
export const ADMIN_LOGIN_DOMAIN = "login.kraakib.app";

export function usernameToEmail(username: string) {
  return `${username.trim().toLowerCase()}@${ADMIN_LOGIN_DOMAIN}`;
}

export const ADMIN_USERNAME_PATTERN = /^[a-z0-9_]{3,32}$/;
