import fs from "node:fs";
import path from "node:path";
import { Resend } from "resend";
import { SITE } from "@/lib/site";
import { buildInvoicePdf } from "@/lib/receipt";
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
      <table role="presentation" style="margin:20px 0 0;border-collapse:collapse;">
        <tr>
          <td style="vertical-align:middle;padding:0 14px 0 0;">
            <img src="${SITE_URL()}/brand/sai-photo.jpg" width="44" height="44" alt="Sai" style="display:block;width:44px;height:44px;border-radius:22px;" />
          </td>
          <td style="vertical-align:middle;">
            <img src="${SITE_URL()}/brand/sai-signature.png" width="84" alt="Sai Gupta" style="display:block;width:84px;height:auto;background:#ffffff;" />
            <span style="color:#5b6b7b;font-size:12px;">Sai Gupta &middot; Founder, SkillSopan</span>
          </td>
        </tr>
      </table>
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
  mobile?: string;
  basePaise?: number;
  promoCode?: string | null;
  promoPercent?: number | null;
}

/** Sent after a confirmed payment. It doubles as the receipt, with a PDF copy, and is never skipped. */
export async function sendWelcomeEmail(to: string, name: string, receipt?: ReceiptDetails) {
  const first = firstName(name);
  const dashboard = `${SITE_URL()}/dashboard`;
  const amount = receipt ? "\u20B9" + (receipt.amountPaise / 100).toLocaleString("en-IN") : null;
  const date = receipt
    ? receipt.paidAt.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })
    : null;

  // The PDF copy is a bonus: if it cannot be built, the email still goes out.
  let attachments: { filename: string; content: Buffer }[] | undefined;
  if (receipt) {
    try {
      const content = await buildInvoicePdf({
        name,
        email: to,
        mobile: receipt.mobile ?? "",
        basePaise: receipt.basePaise ?? receipt.amountPaise,
        paidPaise: receipt.amountPaise,
        promoCode: receipt.promoCode,
        promoPercent: receipt.promoPercent,
        paymentId: receipt.paymentId,
        paidAt: receipt.paidAt,
      });
      attachments = [{ filename: `SkillSopan-Invoice-${receipt.paymentId || "payment"}.pdf`, content }];
    } catch {
      attachments = undefined;
    }
  }

  const row = (k: string, v: string, first = false) =>
    `<tr><td style="padding:9px 0;color:#5b6b7b;${first ? "" : "border-top:1px solid #e3e8ef;"}">${k}</td><td style="padding:9px 0;text-align:right;${first ? "" : "border-top:1px solid #e3e8ef;"}">${v}</td></tr>`;

  const rows = receipt
    ? `<table style="width:100%;border-collapse:collapse;margin:8px 0 4px;font-size:15px;">
         ${row("Plan", "Full course, lifetime access", true)}
         ${row("Amount paid", `<b>${esc(amount!)}</b>`)}
         ${row("Date", esc(date!))}
         ${row("Payment ID", `<span style="font-family:monospace;font-size:13px;">${esc(receipt.paymentId)}</span>`)}
       </table>
       <p style="margin:4px 0 0;color:#5b6b7b;font-size:13px;">${attachments ? "Your invoice is attached as a PDF for your records." : "Please keep this email for your records."}</p>`
    : "";

  const step = (n: number, t: string) =>
    `<tr><td style="vertical-align:top;padding:5px 12px 5px 0;"><span style="display:inline-block;width:24px;height:24px;line-height:24px;text-align:center;border-radius:12px;background:#004080;color:#ffffff;font-size:13px;font-weight:bold;">${n}</span></td><td style="padding:5px 0;">${t}</td></tr>`;

  await send(
    "receipt",
    to,
    `Thank you for enrolling, ${first}! Your SkillSopan invoice`,
    layout(
      "Payment confirmed. The full course is yours for life. Receipt inside.",
      `<h1 style="font-family:Arial,Helvetica,sans-serif;color:#004080;font-size:22px;margin:0 0 12px;">Thank you for enrolling, ${esc(first)}!</h1>
       <p>Thank you for choosing SkillSopan and for investing in yourself. It truly means a great deal to me.</p>
       <p>Your payment is confirmed, and the full course is now yours for life. I wish you all the very best on your learning journey, and I will be cheering for you at every step.</p>
       ${button(dashboard, "Go to my dashboard")}
       <p style="margin:24px 0 4px;font-weight:bold;color:#004080;">Your payment</p>
       ${rows}
       <p style="margin:24px 0 8px;font-weight:bold;color:#004080;">What you have unlocked</p>
       <p style="margin:0;">All 56 lessons with practice files, quizzes and a module assessment for every module, three capstone projects with step-by-step solutions, and your certificate when you finish.</p>
       <p style="margin:24px 0 6px;font-weight:bold;color:#004080;">Your first three steps</p>
       <table style="border-collapse:collapse;">
         ${step(1, "Sign in with your email and password.")}
         ${step(2, "Open your dashboard and press <b>Continue</b> to pick up your next lesson.")}
         ${step(3, "In every lesson, read, try the exercise, then take the quiz.")}
       </table>
       <p style="margin:12px 0 0;color:#5b6b7b;font-size:14px;">A little every day, even 20 minutes, beats a long weekend session.</p>
       <p style="margin:24px 0 0;">For any payment-related query, write to <a href="mailto:sai@skillsopan.org" style="color:#c94f00;font-weight:bold;">sai@skillsopan.org</a>. We will do our best to resolve it as early as possible.</p>
       <p style="margin:22px 0 0;">With gratitude,</p>`
    ),
    `Thank you for enrolling, ${first}!\n\nThank you for choosing SkillSopan and for investing in yourself. Your payment is confirmed, and the full course is now yours for life. I wish you all the very best on your learning journey.\n\nDashboard: ${dashboard}\n${receipt ? `\nYour payment\nPlan: Full course, lifetime access\nAmount paid: ${amount}\nDate: ${date}\nPayment ID: ${receipt.paymentId}\n` : ""}\nFor any payment-related query, write to sai@skillsopan.org. We will do our best to resolve it as early as possible.\n\nWith gratitude,\nSai\nSkillSopan`,
    attachments
  );
}
