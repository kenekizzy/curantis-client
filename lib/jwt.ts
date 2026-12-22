/**
 * Decodes a JWT's `exp` claim (seconds since epoch) without verifying the
 * signature and checks whether the token is expired (or within `bufferSeconds`
 * of expiring). Works in both Node.js and Edge/Browser runtimes.
 */
export function isJwtExpired(
  token: string | null | undefined,
  bufferSeconds = 30,
): boolean {
  if (!token) return true;

  const parts = token.split(".");
  if (parts.length !== 3 || !parts[1]) return true;

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const json =
      typeof atob === "function"
        ? atob(padded)
        : Buffer.from(padded, "base64").toString("utf8");

    const payload = JSON.parse(json) as { exp?: unknown };
    if (typeof payload.exp !== "number") return false;

    return Date.now() >= (payload.exp - bufferSeconds) * 1000;
  } catch {
    return true;
  }
}
