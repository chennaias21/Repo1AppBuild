import fs from "node:fs";
import path from "node:path";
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

async function send(
  kind: string,
  to: string,
  subject: string,
  html: string,
  text: string,
  attachments?: { filename: string; content: Buffer }[]
) {
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: FROM(),
    to,
    replyTo: REPLY_TO,
    subject,
    html,
    text,
    ...(attachments ? { attachments } : {}),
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

/** The free bonus attached to the welcome email. Missing file: the email still goes out without it. */
function cheatSheet(): { filename: string; content: Buffer }[] | undefined {
  try {
    const file = path.join(/*turbopackIgnore: true*/ process.cwd(), "assets", "SkillSopan-Excel-Cheat-Sheet.pdf");
    return [{ filename: "SkillSopan-Excel-Cheat-Sheet.pdf", content: fs.readFileSync(file) }];
  } catch {
    return undefined;
  }
}

/** Sent once, the first time a new learner opens their dashboard. Skipped when near the daily limit. */
export async function sendRegistrationEmail(to: string, name: string) {
  if (!(await underDailyLimit())) return;
  const first = firstName(name);
  const start = `${SITE_URL()}/learn/1/what-excel-does`;
  const pricing = `${SITE_URL()}/pricing`;
  const attachments = cheatSheet();

  await send(
    "welcome",
    to,
    `Welcome to SkillSopan, ${first}. Your first step is done`,
    layout(
      "Thank you for trusting SkillSopan. A small gift is attached.",
      `<h1 style="font-family:Arial,Helvetica,sans-serif;color:#004080;font-size:22px;margin:0 0 12px;">A warm welcome, ${esc(first)}!</h1>
       <p>Thank you for trusting SkillSopan and for taking your first step on your learning journey. It means a lot to me.</p>
       <p>&ldquo;Sopan&rdquo; means steps, and every Excel expert began with a single one. From today, we will climb them together, one clear step at a time. I wish you a wonderful learning journey.</p>
       ${button(start, "Start with lesson 1.1")}
       <div style="background:#e3f5f4;border-radius:8px;padding:14px 16px;margin:20px 0;">
         <p style="margin:0 0 4px;font-weight:bold;color:#004080;">A small gift from me</p>
         <p style="margin:0;">${attachments ? "Attached to this email is" : "We will send you"} a two-page cheat sheet with the most-used Excel formulas and shortcuts, in SkillSopan style. It is a bonus for joining us. Keep it by your keyboard.</p>
       </div>
       <p style="margin:0 0 4px;font-weight:bold;color:#004080;">Ready for the full climb?</p>
       <p style="margin:0;">To explore the full potential, unlock the complete course: all 56 lessons, the three capstone projects with solutions, and your certificate. As a welcome, the <b>first 15 learners</b> to use the code <b style="font-family:monospace;background:#fff1e6;padding:1px 6px;border-radius:4px;">FIRST15</b> get <b>15% off</b>. Once those places are taken, the code stops working, so if you are ready, don&rsquo;t wait too long.</p>
       <p style="margin:16px 0 0;"><a href="${pricing}" style="color:#c94f00;font-weight:bold;">See the full course &rarr;</a></p>
       <p style="margin:22px 0 0;">Thank you, with love,</p>`
    ),
    `A warm welcome, ${first}!\n\nThank you for trusting SkillSopan and for taking your first step on your learning journey. Sopan means steps, and from today we climb them together. I wish you a wonderful learning journey.\n\nStart with lesson 1.1: ${start}\n\nA small gift from me: ${attachments ? "attached is" : "we will send"} a two-page cheat sheet of the most-used Excel formulas and shortcuts. It is a bonus for joining us.\n\nTo explore the full potential, unlock the complete course (56 lessons, 3 projects, certificate): ${pricing}\nThe first 15 learners to use the code FIRST15 get 15% off. Once those places are taken, the code stops working.\n\nThank you, with love,\nSai\nSkillSopan`,
    attachments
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
      `<h1 style="font-family:Arial,Helvetica,sans-serif;color:#004080;font-size:22px;margin:0 0 12px;">You're in, ${esc(first)}!</h1>
       <p>Your payment is confirmed and the full course is now yours for life: all 56 lessons, the quizzes and module assessments, the practice files, the three capstone projects with step-by-step solutions, and your certificate when you finish.</p>
       ${rows}
       ${button(dashboard, "Go to my dashboard")}
       <p>Sign in any time with your email and password. Keep this email as your receipt.</p>
       <p style="color:#5b6b7b;font-size:14px;">You have 14 days to ask for a refund, no questions asked. Just reply to this email.</p>`
    ),
    `You're in, ${first}!\n\nYour payment is confirmed and the full course is now yours for life.\n${receipt ? `\nPlan: Full course, lifetime access\nAmount paid: ${amount}\nDate: ${date}\nPayment ID: ${receipt.paymentId}\n` : ""}\nDashboard: ${dashboard}\n\nYou have 14 days to ask for a refund, no questions asked. Just reply to this email.\n\nSai\nSkillSopan`
  );
}
