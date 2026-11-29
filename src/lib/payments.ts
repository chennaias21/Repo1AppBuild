import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendWelcomeEmail } from "@/lib/email";
import { syncRegistrationToSheet } from "@/lib/sheets";
import { PROMOS, effectivePricePaise, getTier } from "@/lib/tiers";

export type ConfirmResult = "granted" | "already" | "unknown_order" | "amount_mismatch" | "refunded";

/**
 * Marks an order paid and unlocks the course. Used by BOTH the Razorpay webhook and the
 * browser's signed "payment done" call, so a delayed or misconfigured webhook can never leave
 * a paying customer locked out. Safe to call twice: only the call that actually flips the
 * payment to paid sends the email and writes the sheet.
 */
export async function confirmPayment(orderId: string, paymentId: string | undefined, capturedPaise?: number): Promise<ConfirmResult> {
  const admin = createAdminClient();

  const { data: payment } = await admin
    .from("payments")
    .select("id, user_id, status, amount_paise, tier, promo")
    .eq("razorpay_order_id", orderId)
    .single();

  if (!payment) return "unknown_order";
  if (payment.status === "paid") return "already";
  if (payment.status === "refunded") return "refunded";
  if (capturedPaise !== undefined && capturedPaise !== payment.amount_paise) return "amount_mismatch";

  const now = new Date().toISOString();
  const tier = getTier(payment.tier ?? "complete");
  let expiresAt: string | null = null;
  if (tier?.accessMonths) {
    const d = new Date();
    d.setMonth(d.getMonth() + tier.accessMonths);
    expiresAt = d.toISOString();
  }

  // Atomic claim: if the webhook and the browser call arrive together, only one wins this update.
  const { data: claimed } = await admin
    .from("payments")
    .update({ status: "paid", razorpay_payment_id: paymentId ?? null, verified_at: now, expires_at: expiresAt })
    .eq("id", payment.id)
    .in("status", ["created", "failed"])
    .select("id");
  if (!claimed || claimed.length === 0) return "already";

  await admin.from("profiles").update({ access_status: "paid", access_granted_at: now }).eq("id", payment.user_id);

  const [{ data: authUser }, { data: profile }] = await Promise.all([
    admin.auth.admin.getUserById(payment.user_id),
    admin.from("profiles").select("full_name, mobile, created_at").eq("id", payment.user_id).single(),
  ]);
  const email = authUser?.user?.email ?? "";
  const name = profile?.full_name ?? "";

  await admin
    .from("payments")
    .update({ email: email || null, full_name: name || null, mobile: profile?.mobile ?? null })
    .eq("id", payment.id);

  // Access is already granted. The email and sheet row run side by side, so a slow one cannot stack on the other.
  await Promise.allSettled([
    email ? sendWelcomeEmail(email, name, { amountPaise: payment.amount_paise, paymentId: paymentId ?? "", paidAt: new Date(now), mobile: profile?.mobile ?? "", basePaise: tier ? effectivePricePaise(tier) : payment.amount_paise, promoCode: payment.promo ?? null, promoPercent: payment.promo ? PROMOS[payment.promo]?.percent ?? null : null }) : Promise.resolve(),
    syncRegistrationToSheet(
      {
        name,
        email,
        mobile: profile?.mobile ?? "",
        registrationDate: profile?.created_at ?? "",
        paymentStatus: "paid",
        paymentId: paymentId ?? "",
        paymentDate: now,
        accessStatus: "paid",
      },
      payment.user_id,
      "payment_confirmed"
    ),
  ]);

  return "granted";
}
