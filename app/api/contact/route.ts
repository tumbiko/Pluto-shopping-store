import { NextRequest, NextResponse } from "next/server";
import { escapeHtml, getMailTransport } from "@/lib/email/transport";
import { CONTACT_TOPICS, STORE } from "@/lib/storeInfo";

/**
 * Contact form → email to the store inbox (STORE.email), with Reply-To set
 * to the customer so you can answer straight from your inbox.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Best-effort rate limit: 5 messages per 10 minutes per IP (per server instance)
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

const clean = (v: unknown, max: number) =>
  String(v ?? "")
    .replace(/[\r\n]+/g, " ")
    .trim()
    .slice(0, max);

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: real visitors never see or fill this field
  if (body.website) return NextResponse.json({ ok: true });

  const name = clean(body.name, 100);
  const email = clean(body.email, 200);
  const phone = clean(body.phone, 30);
  const orderNumber = clean(body.orderNumber, 60);
  const topic = CONTACT_TOPICS.includes(body.topic as (typeof CONTACT_TOPICS)[number])
    ? (body.topic as string)
    : "Other";
  const message = String(body.message ?? "").trim().slice(0, 3000);

  if (name.length < 2) return NextResponse.json({ ok: false, error: "Please enter your name." }, { status: 400 });
  if (!EMAIL_RE.test(email))
    return NextResponse.json({ ok: false, error: "Please enter a valid email address." }, { status: 400 });
  if (message.length < 10)
    return NextResponse.json({ ok: false, error: "Please write a little more about how we can help." }, { status: 400 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json(
      { ok: false, error: "You've sent several messages already. Please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  const mail = getMailTransport();
  if (!mail) {
    console.warn("📨 Contact form: EMAIL_USER / EMAIL_APP_PASSWORD not set");
    return NextResponse.json(
      { ok: false, error: `Messages can't be sent right now. Please call or WhatsApp us on ${STORE.phone}.` },
      { status: 503 }
    );
  }

  const rows: [string, string][] = [
    ["Name", name],
    ["Email", email],
    ["Phone", phone || "—"],
    ["Order number", orderNumber || "—"],
    ["Topic", topic],
  ];

  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#222;max-width:600px">
  <h2 style="margin:0 0 12px;font-size:18px">New message from the website</h2>
  <table cellpadding="6" style="border-collapse:collapse;margin-bottom:16px">
    ${rows
      .map(
        ([k, v]) =>
          `<tr><td style="color:#777;padding-right:16px">${k}</td><td><strong>${escapeHtml(v)}</strong></td></tr>`
      )
      .join("")}
  </table>
  <div style="white-space:pre-wrap;line-height:1.6;border-left:3px solid #D9A21A;padding:8px 14px;background:#fafafa">${escapeHtml(message)}</div>
  <p style="color:#999;font-size:12px;margin-top:16px">Reply to this email to answer ${escapeHtml(name)} directly.</p>
</div>`;

  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${message}`;

  try {
    await mail.transport.sendMail({
      from: `"${STORE.name} Website" <${mail.user}>`,
      to: STORE.email,
      replyTo: { name, address: email },
      subject: `[Contact] ${topic}: ${name}${orderNumber ? ` (${orderNumber})` : ""}`,
      html,
      text,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("📨 Contact form send failed:", err);
    return NextResponse.json(
      { ok: false, error: `Sorry, your message couldn't be sent. Please call or WhatsApp us on ${STORE.phone}.` },
      { status: 500 }
    );
  }
}
