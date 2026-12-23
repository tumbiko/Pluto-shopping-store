import { createHash } from "crypto";
import { currentUser } from "@clerk/nextjs/server";

/**
 * Store admins: people who can open /admin (the analytics dashboard).
 *
 * The built-in admin is stored as a SHA-256 hash of their email so the address
 * isn't published in this public repository. To add more admins, set
 * ADMIN_EMAILS (comma-separated) in .env and on Vercel.
 */
const BUILT_IN_ADMIN_HASHES = new Set([
  "4e2511c46e0bdebf46729ff5f0ecf176a9664bebb8a8e1dbeea428995655c21c",
]);

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

export function isAdminEmail(email: string): boolean {
  const e = email.trim().toLowerCase();
  if (!e) return false;
  if (BUILT_IN_ADMIN_HASHES.has(sha256(e))) return true;
  const extra = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean);
  return extra.includes(e);
}

type ClerkUser = Awaited<ReturnType<typeof currentUser>>;

/** True if the signed-in user has a *verified* admin email address */
export function isAdminUser(user: ClerkUser): boolean {
  if (!user) return false;
  return user.emailAddresses.some(
    (a) => a.verification?.status === "verified" && isAdminEmail(a.emailAddress)
  );
}

/** The signed-in admin, or null for everyone else */
export async function getAdminUser() {
  const user = await currentUser();
  return isAdminUser(user) ? user : null;
}
