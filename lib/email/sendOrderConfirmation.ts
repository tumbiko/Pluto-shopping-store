import nodemailer from "nodemailer";
import { backendClient } from "@/sanity/lib/backendClient";
import { urlFor } from "@/sanity/lib/image";

/**
 * Order confirmation email ("your order is being processed").
 *
 * Sent through a Gmail account using an App Password:
 *   EMAIL_USER          the Gmail address that sends, e.g. plutoshop@gmail.com
 *   EMAIL_APP_PASSWORD  16-character Google App Password (not the normal password)
 *   EMAIL_FROM_NAME     optional, defaults to "Pluto Shopping Store"
 *
 * Safe to call more than once for the same order: the first successful call
 * records `confirmationEmailSentAt` on the Sanity order, and later calls skip.
 * Never throws, so a mail problem can't break payment processing.
 */

const STORE_NAME = process.env.EMAIL_FROM_NAME || "Pluto Shopping Store";
// Always the live store, so emails never link to a local dev address
const SITE_URL = "https://pluto-shopping-store.vercel.app";
const GOLD = "#D9A21A";
const DARK = "#151515";

interface OrderForEmail {
  _id: string;
  _rev: string;
  orderNumber?: string;
  customerName?: string;
  email?: string;
  orderDate?: string;
  confirmationEmailSentAt?: string;
  address?: {
    name?: string;
    address?: string;
    city?: string;
    state?: string;
    zip?: string;
    phone?: string | number;
  };
  paychangu?: { amount?: string | number; mobileMoneyProvider?: string; mobile?: string };
  products?: {
    quantity?: number;
    product?: { name?: string; price?: number; images?: unknown[] } | null;
  }[];
}

const ORDER_QUERY = `*[_type == "order" && _id == $id][0]{
  _id, _rev, orderNumber, customerName, email, orderDate, confirmationEmailSentAt,
  address, paychangu{amount, mobileMoneyProvider, mobile},
  products[]{quantity, product->{name, price, images}}
}`;

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatMwk(amount: number): string {
  return `MWK ${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function getTransport() {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_APP_PASSWORD;
  if (!user || !pass) return null;
  return {
    user,
    transport: nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass: pass.replace(/\s+/g, "") },
    }),
  };
}

export function buildEmail(order: OrderForEmail) {
  const firstName = (order.address?.name || order.customerName || "there").split(" ")[0];
  const items = (order.products ?? [])
    .filter((p) => p.product)
    .map((p) => {
      const qty = Number(p.quantity) > 0 ? Number(p.quantity) : 1;
      const price = Number(p.product?.price ?? 0);
      let image = "";
      try {
        const first = p.product?.images?.[0];
        if (first) image = urlFor(first as never).width(120).height(120).fit("crop").url();
      } catch {
        image = "";
      }
      return { name: p.product?.name ?? "Item", qty, price, lineTotal: price * qty, image };
    });

  const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
  const paid = Number(order.paychangu?.amount);
  const total = Number.isFinite(paid) && paid > 0 ? paid : subtotal;
  const discount = subtotal - total > 0.009 ? subtotal - total : 0;

  const orderDate = new Date(order.orderDate || Date.now()).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const paymentMethod = [order.paychangu?.mobileMoneyProvider || "Mobile money", order.paychangu?.mobile]
    .filter(Boolean)
    .join(" · ");
  const addr = order.address ?? {};
  const addressLines = [addr.name, addr.address, [addr.city, addr.state, addr.zip].filter(Boolean).join(", "), addr.phone]
    .filter((l) => l !== undefined && l !== null && String(l).trim() !== "")
    .map((l) => escapeHtml(l));
  const trackUrl = `${SITE_URL}/`;
  const orderNumber = escapeHtml(order.orderNumber);

  const itemRows = items
    .map(
      (i) => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #eeeeee;width:64px;vertical-align:top;">
          ${
            i.image
              ? `<img src="${escapeHtml(i.image)}" width="56" height="56" alt="" style="display:block;border-radius:8px;background:#f5f5f5;">`
              : `<div style="width:56px;height:56px;border-radius:8px;background:#f5f5f5;"></div>`
          }
        </td>
        <td style="padding:12px 8px;border-bottom:1px solid #eeeeee;vertical-align:top;font-size:14px;color:${DARK};">
          ${escapeHtml(i.name)}<br>
          <span style="font-size:13px;color:#777777;">Qty: ${i.qty}</span>
        </td>
        <td style="padding:12px 0;border-bottom:1px solid #eeeeee;vertical-align:top;text-align:right;font-size:14px;color:${DARK};white-space:nowrap;">
          ${formatMwk(i.lineTotal)}
        </td>
      </tr>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Order confirmed</title></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,Helvetica,sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;">Payment received for order ${orderNumber}. We're getting it ready to ship.</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden;">
        <tr><td style="background:${DARK};padding:22px 28px;">
          <span style="font-size:22px;font-weight:800;letter-spacing:1px;color:#ffffff;">PLUTO<span style="color:${GOLD};">SHOP</span></span>
        </td></tr>

        <tr><td style="padding:32px 28px 8px;">
          <p style="margin:0 0 6px;font-size:13px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;color:#16a34a;">Payment confirmed</p>
          <h1 style="margin:0 0 14px;font-size:24px;line-height:1.3;color:${DARK};">Thank you for your order, ${escapeHtml(firstName)}!</h1>
          <p style="margin:0;font-size:15px;line-height:1.6;color:#444444;">
            We've received your payment and your order is now being processed.
            We'll get it packed and shipped to you soon.
          </p>
        </td></tr>

        <tr><td style="padding:20px 28px 4px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fafafa;border:1px solid #eeeeee;border-radius:8px;">
            <tr>
              <td style="padding:14px 16px;font-size:13px;color:#777777;">Order number<br><strong style="font-size:14px;color:${DARK};">${orderNumber}</strong></td>
              <td style="padding:14px 16px;font-size:13px;color:#777777;text-align:right;">Order date<br><strong style="font-size:14px;color:${DARK};">${escapeHtml(orderDate)}</strong></td>
            </tr>
          </table>
        </td></tr>

        <tr><td style="padding:20px 28px 0;">
          <h2 style="margin:0 0 4px;font-size:16px;color:${DARK};">Order summary</h2>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${itemRows}</table>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px;font-size:14px;color:#444444;">
            <tr><td style="padding:4px 0;">Subtotal</td><td style="padding:4px 0;text-align:right;">${formatMwk(subtotal)}</td></tr>
            ${discount ? `<tr><td style="padding:4px 0;">Discount</td><td style="padding:4px 0;text-align:right;color:#16a34a;">−${formatMwk(discount)}</td></tr>` : ""}
            <tr><td style="padding:10px 0 0;font-size:16px;font-weight:bold;color:${DARK};border-top:1px solid #eeeeee;">Total paid</td>
                <td style="padding:10px 0 0;font-size:16px;font-weight:bold;color:${DARK};text-align:right;border-top:1px solid #eeeeee;">${formatMwk(total)}</td></tr>
          </table>
        </td></tr>

        <tr><td style="padding:24px 28px 0;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr>
              ${
                addressLines.length
                  ? `<td style="vertical-align:top;padding-right:12px;font-size:14px;line-height:1.6;color:#444444;">
                      <strong style="color:${DARK};">Delivery address</strong><br>${addressLines.join("<br>")}
                    </td>`
                  : ""
              }
              <td style="vertical-align:top;font-size:14px;line-height:1.6;color:#444444;">
                <strong style="color:${DARK};">Payment method</strong><br>${escapeHtml(paymentMethod)}
              </td>
            </tr>
          </table>
        </td></tr>

        <tr><td align="center" style="padding:30px 28px 8px;">
          <a href="${trackUrl}" style="display:inline-block;background:${GOLD};color:#ffffff;text-decoration:none;font-weight:bold;font-size:15px;padding:13px 30px;border-radius:999px;">Track your order</a>
        </td></tr>

        <tr><td style="padding:16px 28px 30px;font-size:13px;line-height:1.6;color:#777777;text-align:center;">
          Questions about your order? Just reply to this email and our team will help.
        </td></tr>

        <tr><td style="background:#fafafa;border-top:1px solid #eeeeee;padding:18px 28px;font-size:12px;line-height:1.6;color:#999999;text-align:center;">
          You're receiving this email because you placed an order at
          <a href="${SITE_URL}" style="color:#999999;">${escapeHtml(STORE_NAME)}</a>.
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const text = [
    `Thank you for your order, ${firstName}!`,
    ``,
    `We've received your payment and your order is now being processed. We'll get it packed and shipped to you soon.`,
    ``,
    `Order number: ${order.orderNumber ?? ""}`,
    `Order date: ${orderDate}`,
    ``,
    ...items.map((i) => `- ${i.name} x${i.qty}: ${formatMwk(i.lineTotal)}`),
    ``,
    `Subtotal: ${formatMwk(subtotal)}`,
    ...(discount ? [`Discount: -${formatMwk(discount)}`] : []),
    `Total paid: ${formatMwk(total)}`,
    `Payment method: ${paymentMethod}`,
    ``,
    `Track your order: ${trackUrl}`,
    ``,
    `${STORE_NAME}`,
  ].join("\n");

  return {
    subject: `Order confirmed: ${order.orderNumber ?? ""} is being processed`,
    html,
    text,
  };
}

export async function sendOrderConfirmationEmail(sanityOrderId: string | null | undefined): Promise<void> {
  if (!sanityOrderId) return;
  const mail = getTransport();
  if (!mail) {
    console.warn("📧 Order email skipped: EMAIL_USER / EMAIL_APP_PASSWORD not set.");
    return;
  }

  try {
    // Claim the order so it is emailed exactly once, even if two webhooks
    // arrive together: only the request whose revision still matches wins.
    let order: OrderForEmail | null = null;
    for (let attempt = 0; attempt < 3 && !order; attempt++) {
      const current = await backendClient.fetch<OrderForEmail | null>(ORDER_QUERY, { id: sanityOrderId });
      if (!current) {
        console.warn("📧 Order email skipped: order not found", sanityOrderId);
        return;
      }
      if (current.confirmationEmailSentAt) return; // already sent
      if (!current.email) {
        console.warn("📧 Order email skipped: order has no customer email", current.orderNumber);
        return;
      }
      try {
        await backendClient
          .patch(current._id)
          .ifRevisionId(current._rev)
          .set({ confirmationEmailSentAt: new Date().toISOString() })
          .commit();
        order = current;
      } catch {
        // Order changed in between (or another request claimed it): re-check
      }
    }
    if (!order) return;

    const { subject, html, text } = buildEmail(order);
    try {
      await mail.transport.sendMail({
        from: `"${STORE_NAME}" <${mail.user}>`,
        to: order.email,
        replyTo: mail.user,
        subject,
        html,
        text,
      });
      console.log(`📧 Order confirmation sent to ${order.email} for ${order.orderNumber}`);
    } catch (err) {
      // Release the claim so a later webhook/verify call can try again
      await backendClient.patch(order._id).unset(["confirmationEmailSentAt"]).commit().catch(() => {});
      console.error("📧 Failed to send order confirmation email:", err);
    }
  } catch (err) {
    console.error("📧 Order confirmation email error:", err);
  }
}
