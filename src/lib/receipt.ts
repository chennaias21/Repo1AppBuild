import fs from "node:fs";
import path from "node:path";
import { PDFDocument, rgb, type PDFFont } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { BUSINESS } from "@/lib/business";

export interface ReceiptData {
  name: string;
  email: string;
  mobile: string;
  planName: string;
  amountPaise: number;
  paymentId: string;
  paidAt: Date;
}

const NAVY = rgb(0, 0.251, 0.502);
const ORANGE = rgb(0.941, 0.408, 0.031);
const INK = rgb(0.106, 0.153, 0.2);
const MUTED = rgb(0.357, 0.42, 0.482);
const LINE = rgb(0.89, 0.91, 0.937);
const TINT = rgb(0.949, 0.961, 0.98);

const root = () => process.cwd();
const asset = (...p: string[]) => path.join(/*turbopackIgnore: true*/ root(), "assets", ...p);

/**
 * A one-page PDF receipt, built with a free library inside the same request that sends the email,
 * so it costs nothing extra. It is a receipt, not a tax invoice, and says no more than the payment record shows.
 */
export async function buildReceiptPdf(r: ReceiptData): Promise<Buffer> {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  pdf.setTitle(`SkillSopan payment receipt ${r.paymentId}`);
  pdf.setAuthor("SkillSopan");

  const regular = await pdf.embedFont(fs.readFileSync(asset("fonts", "poppins-latin-400-normal.ttf")), { subset: true });
  const semi = await pdf.embedFont(fs.readFileSync(asset("fonts", "poppins-latin-600-normal.ttf")), { subset: true });
  const bold = await pdf.embedFont(fs.readFileSync(asset("fonts", "poppins-latin-700-normal.ttf")), { subset: true });
  const rupeeFont = await pdf.embedFont(fs.readFileSync(asset("fonts", "poppins-latin-ext-600-normal.ttf")), { subset: true });

  const page = pdf.addPage([595.28, 841.89]);
  const W = 595.28;
  const M = 48;

  const text = (t: string, x: number, y: number, size: number, font: PDFFont, color = INK) =>
    page.drawText(t, { x, y, size, font, color });
  const textRight = (t: string, xRight: number, y: number, size: number, font: PDFFont, color = INK) =>
    page.drawText(t, { x: xRight - font.widthOfTextAtSize(t, size), y, size, font, color });

  // Header
  const logo = await pdf.embedPng(fs.readFileSync(path.join(/*turbopackIgnore: true*/ root(), "public", "brand", "logo-skillsopan.png")));
  const lh = 34;
  page.drawImage(logo, { x: M, y: 841.89 - M - lh + 6, width: (logo.width / logo.height) * lh, height: lh });
  textRight("PAYMENT RECEIPT", W - M, 841.89 - M - 8, 13, bold, NAVY);
  textRight(r.paidAt.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }), W - M, 841.89 - M - 24, 9.5, regular, MUTED);
  page.drawRectangle({ x: M, y: 841.89 - M - 44, width: W - 2 * M, height: 3, color: NAVY });

  // Thank you
  let y = 841.89 - M - 92;
  text("Thank you for enrolling.", M, y, 22, bold, NAVY);
  y -= 24;
  text("Your payment was received and your full course is now unlocked.", M, y, 11, regular, MUTED);

  // Details
  y -= 38;
  const rows: [string, string][] = [
    ["Receipt for", r.name || "-"],
    ["Email", r.email || "-"],
    ...(r.mobile ? ([["Mobile", r.mobile]] as [string, string][]) : []),
    ["Plan", `${r.planName}, lifetime access`],
    ["Payment ID", r.paymentId || "-"],
    ["Paid through", "Razorpay"],
  ];
  const rowH = 30;
  const boxTop = y + 12;
  const boxH = (rows.length + 1) * rowH + 8;
  page.drawRectangle({ x: M, y: boxTop - boxH, width: W - 2 * M, height: boxH, color: TINT });
  rows.forEach(([k, v], i) => {
    const ry = boxTop - 24 - i * rowH;
    text(k, M + 16, ry, 10, regular, MUTED);
    textRight(v, W - M - 16, ry, 10.5, semi);
    page.drawRectangle({ x: M + 16, y: ry - 9, width: W - 2 * M - 32, height: 0.6, color: LINE });
  });
  // Amount row, with the rupee sign from a font that has it
  const ay = boxTop - 24 - rows.length * rowH - 4;
  text("Amount paid", M + 16, ay, 11, semi, INK);
  const amount = (r.amountPaise / 100).toLocaleString("en-IN");
  const amountW = bold.widthOfTextAtSize(amount, 17);
  const rupeeW = rupeeFont.widthOfTextAtSize("₹", 17);
  page.drawText("₹", { x: W - M - 16 - amountW - rupeeW - 2, y: ay - 1, size: 17, font: rupeeFont, color: ORANGE });
  page.drawText(amount, { x: W - M - 16 - amountW, y: ay - 1, size: 17, font: bold, color: ORANGE });

  // What you unlocked
  y = boxTop - boxH - 36;
  text("What you have unlocked", M, y, 13, bold, NAVY);
  page.drawRectangle({ x: M, y: y - 6, width: 26, height: 2.5, color: ORANGE });
  const items = [
    "All 56 lessons with practice files",
    "Quizzes in every lesson and a 15-question assessment for each module",
    "Three capstone projects with step-by-step solutions",
    "Your SkillSopan certificate when you finish the course",
    "Lifetime access, and email support",
  ];
  y -= 26;
  for (const it of items) {
    page.drawCircle({ x: M + 4, y: y + 3.5, size: 2.4, color: ORANGE });
    text(it, M + 16, y, 10.5, regular, INK);
    y -= 20;
  }

  // Wishes and help
  y -= 14;
  page.drawRectangle({ x: M, y: y - 62, width: W - 2 * M, height: 78, color: rgb(0.89, 0.961, 0.957) });
  text("Wishing you every success on your learning journey.", M + 16, y - 6, 11.5, semi, NAVY);
  text("For any payment-related query, write to sai@skillsopan.org and we will", M + 16, y - 28, 10, regular, INK);
  text("do our best to resolve it as early as possible.", M + 16, y - 42, 10, regular, INK);

  // Footer
  page.drawRectangle({ x: M, y: 62, width: W - 2 * M, height: 0.8, color: LINE });
  text(`SkillSopan  |  operated by ${BUSINESS.legalName}`, M, 46, 8.5, regular, MUTED);
  textRight("skillsopan.org  |  sai@skillsopan.org", W - M, 46, 8.5, regular, MUTED);
  text("This is a computer-generated receipt and needs no signature.", M, 32, 8, regular, MUTED);

  return Buffer.from(await pdf.save());
}

