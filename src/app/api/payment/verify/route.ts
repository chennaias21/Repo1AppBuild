import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { confirmPayment } from "@/lib/payments";

/**
 * Called by the browser right after Razorpay checkout succeeds. It does not trust the browser:
 * Razorpay signs "orderId|paymentId" with our secret key, and we recompute that signature here.
 * Only a payment that Razorpay itself signed can unlock the course, so this is as safe as the
 * webhook, and it means a delayed webhook never leaves a paying customer locked out.
 */
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  const body = await request.json().catch(() => null);
  const orderId = body?.razorpay_order_id;
  const paymentId = body?.razorpay_payment_id;
  const signature = body?.razorpay_signature;
  if (typeof orderId !== "string" || typeof paymentId !== "string" || typeof signature !== "string") {
    return NextResponse.json({ error: "Missing payment details." }, { status: 400 });
  }

  const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!).update(`${orderId}|${paymentId}`).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return NextResponse.json({ error: "Payment could not be verified." }, { status: 400 });
  }

  // The order must belong to the person asking.
  const { data: order } = await createAdminClient().from("payments").select("user_id").eq("razorpay_order_id", orderId).single();
  if (!order || order.user_id !== user.id) return NextResponse.json({ error: "Unknown order." }, { status: 404 });

  const result = await confirmPayment(orderId, paymentId);
  return NextResponse.json({ ok: result === "granted" || result === "already", result });
}
