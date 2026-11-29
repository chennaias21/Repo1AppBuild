import fs from "node:fs";
import path from "node:path";
import { PDFDocument, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { BUSINESS } from "@/lib/business";

export interface InvoiceData {
  name: string;
  email: string;
  mobile: string;
  /** Price before any promo code, in paise. */
  basePaise: number;
  /** What was actually paid, in paise. */
  paidPaise: number;
  promoCode?: string | null;
  promoPercent?: number | null;
  paymentId: string;
  paidAt: Date;
}

const NAVY = rgb(0, 0.251, 0.502);
const ORANGE = rgb(0.941, 0.408, 0.031);
const INK = rgb(0.106, 0.153, 0.2);
const MUTED = rgb(0.357, 0.42, 0.482);
const LINE = rgb(0.89, 0.91, 0.937);
const TINT = rgb(0.949, 0.961, 0.98);
const WHITE = rgb(1, 1, 1);

const asset = (...p: string[]) => path.join(/*turbopackIgnore: true*/ process.cwd(), "assets", ...p);
const inr = (paise: number) => (paise / 100).toLocaleString("en-IN", { minimumFractionDigits: paise % 100 ? 2 : 0 });
const fmtDate = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

/** Invoice number, derived from the payment so it is stable and unique: SKS-20261129-AB12CD. */
export function invoiceNumber(paymentId: string, paidAt: Date): string {
  const ymd = paidAt.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }).replaceAll("-", "");
  const tail = paymentId.replace(/^pay_/, "").slice(-6).toUpperCase() || "000000";
  return `SKS-${ymd}-${tail}`;
}

/**
 * A one-page invoice PDF, built with a free library inside the same request that sends the email,
 * so it costs nothing extra. It states only what the payment record shows: no tax number is claimed.
 */
export async function buildInvoicePdf(d: InvoiceData): Promise<Buffer> {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const invNo = invoiceNumber(d.paymentId, d.paidAt);
  pdf.setTitle(`SkillSopan invoice ${invNo}`);
  pdf.setAuthor("SkillSopan");

  const regular = await pdf.embedFont(fs.readFileSync(asset("fonts", "poppins-latin-400-normal.ttf")), { subset: true });
  const semi = await pdf.embedFont(fs.readFileSync(asset("fonts", "poppins-latin-600-normal.ttf")), { subset: true });
  const bold = await pdf.embedFont(fs.readFileSync(asset("fonts", "poppins-latin-700-normal.ttf")), { subset: true });
  const rupee = await pdf.embedFont(fs.readFileSync(asset("fonts", "poppins-latin-ext-600-normal.ttf")), { subset: true });

  const H = 841.89;
  const W = 595.28;
  const M = 48;
  const page: PDFPage = pdf.addPage([W, H]);

  const text = (t: string, x: number, y: number, size: number, font: PDFFont, color = INK) => page.drawText(t, { x, y, size, font, color });
  const textRight = (t: string, xr: number, y: number, size: number, font: PDFFont, color = INK) =>
    page.drawText(t, { x: xr - font.widthOfTextAtSize(t, size), y, size, font, color });
  /** Money with the rupee sign drawn from a font that has it, right-aligned. */
  const money = (paise: number, xr: number, y: number, size: number, font: PDFFont, color = INK, negative = false) => {
    const num = inr(paise);
    const w = font.widthOfTextAtSize(num, size);
    const rw = rupee.widthOfTextAtSize("\u20B9", size);
    page.drawText(num, { x: xr - w, y, size, font, color });
    page.drawText("\u20B9", { x: xr - w - rw - 1.5, y, size, font: rupee, color });
    if (negative) {
      const mw = font.widthOfTextAtSize("-", size);
      page.drawText("-", { x: xr - w - rw - 1.5 - mw - 1, y, size, font, color });
    }
  };

  // Header
  const logo = await pdf.embedPng(fs.readFileSync(path.join(/*turbopackIgnore: true*/ process.cwd(), "public", "brand", "logo-skillsopan.png")));
  const lh = 34;
  page.drawImage(logo, { x: M, y: H - M - lh + 6, width: (logo.width / logo.height) * lh, height: lh });
  textRight("INVOICE", W - M, H - M - 6, 20, bold, NAVY);
  page.drawRectangle({ x: M, y: H - M - 44, width: W - 2 * M, height: 3, color: NAVY });

  // Invoice meta (right) and parties (left)
  let y = H - M - 74;
  const meta: [string, string][] = [
    ["Invoice no.", invNo],
    ["Invoice date", fmtDate(d.paidAt)],
    ["Payment status", "Paid"],
  ];
  meta.forEach(([k, v], i) => {
    textRight(v, W - M, y - i * 17, 10, semi);
    textRight(k, W - M - 150, y - i * 17, 9.5, regular, MUTED);
  });

  text("FROM", M, y, 8.5, bold, MUTED);
  text("SkillSopan", M, y - 16, 11, bold, NAVY);
  text(`Operated by ${BUSINESS.legalName}`, M, y - 31, 9.5, regular);
  text(BUSINESS.supportEmail, M, y - 45, 9.5, regular);
  text("skillsopan.org", M, y - 59, 9.5, regular);

  y -= 92;
  text("BILLED TO", M, y, 8.5, bold, MUTED);
  text(d.name || "-", M, y - 16, 11, bold, NAVY);
  text(d.email || "-", M, y - 31, 9.5, regular);
  if (d.mobile) text(`Mobile: ${d.mobile}`, M, y - 45, 9.5, regular);

  // Line items
  y -= 84;
  const tx = { desc: M + 10, qty: 330, unit: 440, amt: W - M - 10 };
  page.drawRectangle({ x: M, y: y - 8, width: W - 2 * M, height: 26, color: NAVY });
  text("Description", tx.desc, y, 9.5, semi, WHITE);
  textRight("Qty", tx.qty + 14, y, 9.5, semi, WHITE);
  textRight("Unit price", tx.unit, y, 9.5, semi, WHITE);
  textRight("Amount", tx.amt, y, 9.5, semi, WHITE);

  y -= 34;
  text("SkillSopan Full Course", tx.desc, y, 10.5, semi);
  text("Online course with lifetime access", tx.desc, y - 14, 9, regular, MUTED);
  textRight("1", tx.qty + 14, y, 10, regular);
  money(d.basePaise, tx.unit, y, 10, regular);
  money(d.basePaise, tx.amt, y, 10, regular);
  page.drawRectangle({ x: M, y: y - 26, width: W - 2 * M, height: 0.8, color: LINE });

  // Totals
  y -= 52;
  const lab = W - M - 190;
  const row = (label: string, paise: number, opts: { negative?: boolean; strong?: boolean } = {}) => {
    text(label, lab, y, opts.strong ? 11 : 10, opts.strong ? bold : regular, opts.strong ? NAVY : MUTED);
    money(paise, tx.amt, y, opts.strong ? 12 : 10, opts.strong ? bold : regular, opts.strong ? NAVY : INK, opts.negative);
    y -= opts.strong ? 22 : 18;
  };
  row("Subtotal", d.basePaise);
  const discount = d.basePaise - d.paidPaise;
  if (discount > 0) {
    row(`Discount${d.promoCode ? ` (${d.promoCode}${d.promoPercent ? `, ${d.promoPercent}%` : ""})` : ""}`, discount, { negative: true });
  }
  page.drawRectangle({ x: lab, y: y + 14, width: W - M - lab, height: 0.8, color: LINE });
  y -= 4;
  row("Total", d.paidPaise, { strong: true });
  page.drawRectangle({ x: lab - 6, y: y - 8, width: W - M - lab + 6, height: 28, color: TINT });
  text("Amount paid", lab, y, 11, bold, NAVY);
  money(d.paidPaise, tx.amt, y, 12, bold, ORANGE);
  y -= 22;
  text("Balance due", lab, y, 10, regular, MUTED);
  money(0, tx.amt, y, 10, regular);

  // Payment details
  y -= 46;
  text("PAYMENT DETAILS", M, y, 8.5, bold, MUTED);
  const pay: [string, string][] = [
    ["Payment date", fmtDate(d.paidAt)],
    ["Paid through", "Razorpay (online payment)"],
    ["Payment ID", d.paymentId || "-"],
    ["Currency", "INR"],
  ];
  const boxH = pay.length * 22 + 14;
  page.drawRectangle({ x: M, y: y - 14 - boxH + 22, width: W - 2 * M, height: boxH, color: TINT });
  pay.forEach(([k, v], i) => {
    const ry = y - 14 - i * 22;
    text(k, M + 14, ry, 9.5, regular, MUTED);
    textRight(v, W - M - 14, ry, 10, semi);
  });

  // Notes and footer
  text("The amount above is inclusive of applicable taxes, if any.", M, 92, 8.5, regular, MUTED);
  text(`Questions about this payment? Write to ${BUSINESS.supportEmail}.`, M, 78, 8.5, regular, MUTED);
  page.drawRectangle({ x: M, y: 62, width: W - 2 * M, height: 0.8, color: LINE });
  text(`SkillSopan  |  operated by ${BUSINESS.legalName}`, M, 46, 8.5, regular, MUTED);
  textRight("skillsopan.org", W - M, 46, 8.5, regular, MUTED);
  text("This is a computer-generated invoice and does not require a signature.", M, 32, 8, regular, MUTED);

  return Buffer.from(await pdf.save());
}
