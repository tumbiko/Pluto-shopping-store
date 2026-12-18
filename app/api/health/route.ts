import { NextResponse } from "next/server";
import { backendClient } from "@/sanity/lib/backendClient";

/**
 * GET /api/health — is the live site configured to take orders?
 * Reports yes/no only (never secret values). The Sanity check is a dry run:
 * it asks Sanity whether an order could be saved, without saving anything.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  let canSaveOrders = false;
  let sanityError: string | undefined;
  try {
    await backendClient.create({ _type: "order", orderNumber: "health-check" }, { dryRun: true });
    canSaveOrders = true;
  } catch (err: unknown) {
    const e = err as { statusCode?: number; message?: string };
    sanityError = e.statusCode === 401 ? "Sanity token missing or invalid (401)"
      : e.statusCode === 403 ? "Sanity token has no write permission (403)"
      : `Sanity error${e.statusCode ? ` (${e.statusCode})` : ""}`;
  }

  return NextResponse.json({
    canSaveOrders,
    ...(sanityError ? { sanityError } : {}),
    config: {
      SANITY_API_TOKEN: Boolean(process.env.SANITY_API_TOKEN),
      SANITY_API_WRITE_TOKEN: Boolean(process.env.SANITY_API_WRITE_TOKEN),
      PAYCHANGU_SECRET_KEY: Boolean(process.env.PAYCHANGU_SECRET_KEY),
      PAYCHANGU_WEBHOOK_SECRET: Boolean(process.env.PAYCHANGU_WEBHOOK_SECRET),
      EMAIL_USER: Boolean(process.env.EMAIL_USER),
      EMAIL_APP_PASSWORD: Boolean(process.env.EMAIL_APP_PASSWORD),
      DATABASE_URL: Boolean(process.env.DATABASE_URL),
    },
  });
}
