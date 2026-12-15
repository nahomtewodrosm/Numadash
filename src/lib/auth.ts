import { createHash, randomInt } from "node:crypto";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { connectToDatabase } from "@/lib/mongodb";
import { AdminModel, type AdminRecord } from "@/models/Admin";
import { getJwtSecret } from "@/lib/jwt-secret";

export const ADMIN_COOKIE = "hif_admin";
const SESSION_DAYS = 7;
const RESET_MINUTES = 15;
const DEFAULT_ADMIN_EMAIL = "admin@habeshairon.com";
const DEFAULT_ADMIN_PASSWORD = "12345678";

export interface AdminSession {
  email: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 11);
}

export async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signAdminToken(email: string): Promise<string> {
  return new SignJWT({ email, role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("habesha-admin")
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(getJwtSecret());
}

export async function verifyAdminToken(
  token: string,
): Promise<AdminSession | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret(), {
      algorithms: ["HS256"],
    });
    if (payload.role !== "admin" || typeof payload.email !== "string") {
      return null;
    }
    return { email: payload.email };
  } catch {
    return null;
  }
}

export const adminCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_DAYS * 24 * 60 * 60,
};

function normalizeIdentifier(identifier: string): string {
  const value = identifier.trim().toLowerCase();
  if (!value || value === "admin" || value === "owner") {
    return (process.env.ADMIN_EMAIL ?? DEFAULT_ADMIN_EMAIL).toLowerCase();
  }
  return value;
}

/**
 * Creates the owner account on first use. The initial password comes from
 * ADMIN_PASSWORD (12345678 by default). Changing it in the dashboard updates
 * the database and is not overwritten by this seed.
 */
export async function ensureAdmin(): Promise<AdminRecord & { _id: unknown }> {
  await connectToDatabase();

  const email = (process.env.ADMIN_EMAIL ?? DEFAULT_ADMIN_EMAIL).toLowerCase();
  const existing = await AdminModel.findOne({ email }).lean().exec();
  if (existing) return existing as AdminRecord & { _id: unknown };

  try {
    const created = await AdminModel.create({
      email,
      passwordHash: await hashPassword(
        process.env.ADMIN_PASSWORD ?? DEFAULT_ADMIN_PASSWORD,
      ),
    });
    return created.toObject() as AdminRecord & { _id: unknown };
  } catch (error) {
    const raced = await AdminModel.findOne({ email }).lean().exec();
    if (raced) return raced as AdminRecord & { _id: unknown };
    throw error;
  }
}

export async function authenticateAdmin(
  identifier: string,
  password: string,
): Promise<AdminSession | null> {
  await connectToDatabase();
  await ensureAdmin();

  const email = normalizeIdentifier(identifier);
  const admin = await AdminModel.findOne({ email }).lean().exec();
  if (!admin) return null;

  const valid = await verifyPassword(password, admin.passwordHash);
  if (!valid) return null;

  await AdminModel.updateOne(
    { _id: admin._id },
    { $set: { lastLoginAt: new Date() } },
  ).exec();

  return { email: admin.email };
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}

function readCookie(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}

export async function getAdminSessionFromRequest(
  request: Request,
): Promise<AdminSession | null> {
  const authorization = request.headers.get("authorization");
  if (authorization?.toLowerCase().startsWith("bearer ")) {
    const token = authorization.slice(7).trim();
    if (token) return verifyAdminToken(token);
  }

  const token = readCookie(request.headers.get("cookie"), ADMIN_COOKIE);
  if (!token) return null;
  return verifyAdminToken(token);
}

function hashCode(code: string): string {
  return createHash("sha256")
    .update(`${code}:${process.env.JWT_SECRET ?? "habesha-iron-reset"}`)
    .digest("hex");
}

export async function requestPasswordReset(
  identifier: string,
): Promise<{ sent: boolean; devCode?: string }> {
  await connectToDatabase();
  await ensureAdmin();

  const email = normalizeIdentifier(identifier);
  const admin = await AdminModel.findOne({ email }).lean().exec();
  if (!admin) return { sent: false };

  const code = String(randomInt(100000, 1000000));
  await AdminModel.updateOne(
    { _id: admin._id },
    {
      $set: {
        resetCodeHash: hashCode(code),
        resetCodeExpires: new Date(Date.now() + RESET_MINUTES * 60_000),
      },
    },
  ).exec();

  console.info(
    `[HABESHA IRON] Password reset code for ${email}: ${code}. It expires in ${RESET_MINUTES} minutes.`,
  );

  return {
    sent: true,
    devCode: process.env.NODE_ENV === "production" ? undefined : code,
  };
}

export async function resetAdminPassword(
  identifier: string,
  code: string,
  newPassword: string,
): Promise<{ ok: boolean; reason?: string }> {
  await connectToDatabase();

  const email = normalizeIdentifier(identifier);
  const admin = await AdminModel.findOne({ email }).lean().exec();
  if (
    !admin?.resetCodeHash ||
    !admin.resetCodeExpires ||
    admin.resetCodeExpires.getTime() < Date.now()
  ) {
    return {
      ok: false,
      reason: "That reset code is invalid or has expired. Request a new one.",
    };
  }

  if (hashCode(code.trim()) !== admin.resetCodeHash) {
    return { ok: false, reason: "That reset code is not correct." };
  }

  await AdminModel.updateOne(
    { _id: admin._id },
    {
      $set: {
        passwordHash: await hashPassword(newPassword),
        resetCodeHash: null,
        resetCodeExpires: null,
      },
    },
  ).exec();

  return { ok: true };
}

export async function changeAdminPassword(
  identifier: string,
  currentPassword: string,
  newPassword: string,
): Promise<{ ok: boolean; reason?: string }> {
  await connectToDatabase();

  const email = normalizeIdentifier(identifier);
  const admin = await AdminModel.findOne({ email }).lean().exec();
  if (!admin) {
    return { ok: false, reason: "Account not found." };
  }

  const valid = await verifyPassword(currentPassword, admin.passwordHash);
  if (!valid) {
    return { ok: false, reason: "Your current password is not correct." };
  }

  await AdminModel.updateOne(
    { _id: admin._id },
    {
      $set: {
        passwordHash: await hashPassword(newPassword),
        resetCodeHash: null,
        resetCodeExpires: null,
      },
    },
  ).exec();

  return { ok: true };
}

