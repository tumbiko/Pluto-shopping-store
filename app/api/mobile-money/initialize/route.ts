import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const secretKey = process.env.PAYCHANGU_SECRET_KEY;

    if (!secretKey) {
      return NextResponse.json(
        { status: "failed", message: "Missing PAYCHANGU_SECRET_KEY" },
        { status: 500 }
      );
    }

    // 🔍 Validate required fields PayChangu expects
    const required = ["mobile", "mobile_money_operator_ref_id", "amount", "email"];
    for (const field of required) {
      if (!body[field]) {
        return NextResponse.json(
          { status: "failed", message: `Missing field: ${field}` },
          { status: 400 }
        );
      }
    }

    console.log("📌 Initializing PayChangu mobile money charge:", body);

    const { items, metadata, ...payChanguPayload } = body;

    // We generate a local orderNumber to identify the order initially
    const localOrderNumber = metadata?.orderNumber;

    if (!Array.isArray(items) || items.length === 0 || !metadata?.orderNumber) {
      return NextResponse.json(
        { status: "failed", message: "Missing order items or order number" },
        { status: 400 }
      );
    }

    // Default quantity to 1 so older clients that omit it still store a valid order
    const normalizedItems = items.map((it: any) => ({
      ...it,
      quantity: Number(it?.quantity) > 0 ? Number(it.quantity) : 1,
    }));

    // Create the pending order BEFORE charging. If Sanity (which the web and
    // mobile order pages read from) fails, do not charge the customer for an
    // order that will never appear.
    const { createOrderInPostgres } = await import("@/Actions/createOrderInPostgres");
    const { createOrderInSanity } = await import("@/Actions/CreateOrderInSanity");
    const [, sanityResult] = await Promise.allSettled([
      createOrderInPostgres(normalizedItems, metadata),
      createOrderInSanity(normalizedItems, metadata),
    ]);

    if (sanityResult.status === "rejected") {
      console.error("❌ Failed to create pending order in Sanity:", sanityResult.reason);
      return NextResponse.json(
        { status: "failed", message: "Could not create your order. You have not been charged." },
        { status: 500 }
      );
    }
    console.log("✅ Pending order created with local orderNumber:", localOrderNumber);

    // ✅ Call the official initialize endpoint
    const res = await fetch(
      "https://api.paychangu.com/mobile-money/payments/initialize",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${secretKey}`,
        },
        body: JSON.stringify(payChanguPayload),
      }
    );

    const data = await res.json();
    console.log("📤 PayChangu initialize response:", data);

    // ❗Ensure we extract the real charge_id correctly
    const chargeId =
      data?.data?.chargeId ||
      data?.data?.charge_id ||
      data?.chargeId ||
      data?.charge_id ||
      null;

    if (!chargeId) {
      console.warn("⚠️ PayChangu returned no charge_id");
    } else if (localOrderNumber) {
      // ✅ UPDATE the pending order with the real PayChangu chargeId!
      try {
        const prisma = (await import("@/lib/prisma")).default;
        const { backendClient } = await import("@/sanity/lib/backendClient");
        
        // updateMany: no throw if the Postgres row was never created
        await prisma.order.updateMany({
          where: { orderNumber: localOrderNumber },
          data: { payChanguChargeId: String(chargeId) }
        });
        
        const sanityOrder = await backendClient.fetch(
          `*[_type == "order" && orderNumber == $localOrderNumber][0]`,
          { localOrderNumber }
        );
        if (sanityOrder?._id) {
          await backendClient.patch(sanityOrder._id).set({ paychangu: { chargeId: String(chargeId) } }).commit();
        }
        console.log(`✅ Updated pending order ${localOrderNumber} with PayChangu charge_id: ${chargeId}`);
      } catch (err) {
        console.error("❌ Failed to update pending order with real charge_id:", err);
      }
    }

    return NextResponse.json(
      {
        status: data.status ?? "pending", // PayChangu usually returns "success" here
        message: data.message ?? "Payment initiated",
        charge_id: chargeId,
        raw: data, // optional for debugging
      },
      { status: res.status }
    );
  } catch (error) {
    console.error("❌ PayChangu initialize error:", error);
    return NextResponse.json(
      { status: "failed", message: "Payment initiation failed" },
      { status: 500 }
    );
  }
}
