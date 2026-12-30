export const unsentCookie = "bloque-unsent";
const YEAR = 60 * 60 * 24 * 365;

export function rememberUnsent(hasUnsent: boolean) {
  document.cookie = `${unsentCookie}=1; path=/; max-age=${hasUnsent ? YEAR : 0}; samesite=lax`;
}
