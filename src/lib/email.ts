import { Resend } from "resend";
import { SITE } from "@/lib/site";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Resend's free plan allows 100 emails a day. The site only sends what a learner needs:
 * one welcome email at sign-up and one receipt after payment. Password-reset emails come from
 * Supabase. When the last 24 hours are close to the limit, the welcome email is skipped, so
 * receipts and resets always still have room.
 */
const DAILY_SOFT_LIMIT = 60;

const FROM = () => process.env.EMAIL_FROM ?? "Sai from SkillSopan <sai@skillsopan.org>";
const REPLY_TO = "sai@skillsopan.org";
const SITE_URL = () => process.env.NEXT_PUBLIC_SITE_URL ?? "https://skillsopan.org";

/** Names come from a sign-up form, so they are escaped before going into HTML. */
function esc(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
}

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || "there";
}

async function underDailyLimit(): Promise<boolean> {
  try {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count, error } = await createAdminClient().from("email_log").select("id", { count: "exact", head: true }).gte("created_at", since);
    if (error) return true; // table not created yet: do not block mail
    return (count ?? 0) < DAILY_SOFT_LIMIT;
  } catch {
    return true;
  }
}

async function send(kind: string, to: string, subject: string, html: string, text: string) {
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: FROM(),
    to,
    replyTo: REPLY_TO,
    subject,
    html,
    text,
  });
  if (error) throw new Error(`${kind} email failed: ${error.message}`);
  try {
    await createAdminClient().from("email_log").insert({ kind, recipient: to });
  } catch {
    // Logging is only for the daily guard; never fail an email because of it.
  }
}

function layout(preheader: string, body: string): string {
  return `<!doctype html>
<html><body style="margin:0;padding:0;background:#f2f5fa;">
  <span style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader)}</span>
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;padding:24px 16px;color:#1b2733;line-height:1.6;font-size:16px;">
    <div style="background:#ffffff;border-radius:12px;padding:28px 24px;">
      <p style="font-size:22px;font-weight:bold;margin:0 0 20px;">
        <span style="color:#004080;">Skill</span><span style="color:#f06808;">Sopan</span>
      </p>
      ${body}
      <p style="margin:28px 0 0;">Sai<br /><span style="color:#5b6b7b;font-size:14px;">SkillSopan</span></p>
    </div>
    <p style="color:#5b6b7b;font-size:13px;text-align:center;margin:16px 0 0;">
      ${esc(SITE.tagline)}<br />Just reply to this email if you need help.
    </p>
  </div>
</body></html>`;
}

function button(href: string, label: string): string {
  return `<p style="margin:24px 0;"><a href="${href}" style="display:inline-block;background:#c94f00;color:#ffffff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;">${esc(label)}</a></p>`;
}

/** Sent once, the first time a new learner opens their dashboard. Skipped when near the daily limit. */
export async function sendRegistrationEmail(to: string, name: string) {
  if (!(await underDailyLimit())) return;
  const first = firstName(name);
  const start = `${SITE_URL()}/learn/1/what-excel-does`;
  await send(
    "welcome",
    to,
    `Welcome to SkillSopan, ${first}`,
    layout(
      "Your account is ready. Lesson 1.1 is free and takes 8 minutes.",
      `<h1 style="color:#004080;font-size:22px;margin:0 0 12px;">Welcome, ${esc(first)}!</h1>
       <p>Your SkillSopan account is ready. The first 12 lessons are free, so you can start climbing right now.</p>
       ${button(start, "Start with lesson 1.1")}
       <p>Your dashboard saves your progress, so you can stop and carry on any time.</p>
       <p>If you get stuck, just reply to this email. It comes straight to me.</p>`
    ),
    `Welcome to SkillSopan, ${first}!\n\nYour account is ready. The first 12 lessons are free.\nStart here: ${start}\n\nYour dashboard saves your progress. If you get stuck, reply to this email.\n\nSai\nSkillSopan`
  );
}

export interface ReceiptDetails {
  amountPaise: number;
  paymentId: string;
  paidAt: Date;
}

/** Sent after a confirmed payment. It doubles as the receipt, and is never skipped. */
export async function sendWelcomeEmail(to: string, name: string, receipt?: ReceiptDetails) {
  const first = firstName(name);
  const dashboard = `${SITE_URL()}/dashboard`;
  const amount = receipt ? "₹" + (receipt.amountPaise / 100).toLocaleString("en-IN") : null;
  const date = receipt ? receipt.paidAt.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }) : null;

  const rows = receipt
    ? `<table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:15px;">
         <tr><td style="padding:8px 0;color:#5b6b7b;">Plan</td><td style="padding:8px 0;text-align:right;">Full course, lifetime access</td></tr>
         <tr><td style="padding:8px 0;color:#5b6b7b;border-top:1px solid #e3e8ef;">Amount paid</td><td style="padding:8px 0;text-align:right;border-top:1px solid #e3e8ef;">${esc(amount!)}</td></tr>
         <tr><td style="padding:8px 0;color:#5b6b7b;border-top:1px solid #e3e8ef;">Date</td><td style="padding:8px 0;text-align:right;border-top:1px solid #e3e8ef;">${esc(date!)}</td></tr>
         <tr><td style="padding:8px 0;color:#5b6b7b;border-top:1px solid #e3e8ef;">Payment ID</td><td style="padding:8px 0;text-align:right;border-top:1px solid #e3e8ef;font-family:monospace;font-size:13px;">${esc(receipt.paymentId)}</td></tr>
       </table>`
    : "";

  await send(
    "receipt",
    to,
    "Your SkillSopan course is unlocked (receipt inside)",
    layout(
      "Payment confirmed. All 56 lessons, the projects and your certificate are now open.",
      `<h1 style="color:#004080;font-size:22px;margin:0 0 12px;">You're in, ${esc(first)}!</h1>
       <p>Your payment is confirmed and the full course is now yours for life: all 56 lessons, the quizzes and module assessments, the practice files, the three capstone projects with step-by-step solutions, and your certificate when you finish.</p>
       ${rows}
       ${button(dashboard, "Go to my dashboard")}
       <p>Sign in any time with your email and password. Keep this email as your receipt.</p>
       <p style="color:#5b6b7b;font-size:14px;">You have 14 days to ask for a refund, no questions asked. Just reply to this email.</p>`
    ),
    `You're in, ${first}!\n\nYour payment is confirmed and the full course is now yours for life.\n${receipt ? `\nPlan: Full course, lifetime access\nAmount paid: ${amount}\nDate: ${date}\nPayment ID: ${receipt.paymentId}\n` : ""}\nDashboard: ${dashboard}\n\nYou have 14 days to ask for a refund, no questions asked. Just reply to this email.\n\nSai\nSkillSopan`
  );
}
