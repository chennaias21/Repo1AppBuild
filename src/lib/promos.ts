import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { PROMOS } from "@/lib/tiers";

/**
 * A code with a limit stops working once that many learners have used it. Paid uses count, and so
 * do orders started in the last 30 minutes, so the last places cannot be oversold by simultaneous buyers.
 * If the database cannot be read, the code is allowed rather than blocking a customer.
 */
export async function promoAvailable(code: string): Promise<boolean> {
  const max = PROMOS[code]?.maxUses;
  if (!max) return true;
  try {
    const admin = createAdminClient();
    const recent = new Date(Date.now() - 30 * 60 * 1000).toISOString();
    const { count, error } = await admin
      .from("payments")
      .select("id", { count: "exact", head: true })
      .eq("promo", code)
      .or(`status.eq.paid,and(status.eq.created,created_at.gte.${recent})`);
    if (error) return true;
    return (count ?? 0) < max;
  } catch {
    return true;
  }
}
