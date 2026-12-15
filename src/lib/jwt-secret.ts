const DEV_FALLBACK = "habesha-iron-dev-secret-please-set-JWT_SECRET";

export function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      console.warn(
        "JWT_SECRET is not set. Using the development fallback secret — set JWT_SECRET before deploying.",
      );
    }
    return new TextEncoder().encode(DEV_FALLBACK);
  }
  return new TextEncoder().encode(secret);
}
