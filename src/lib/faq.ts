import { BUSINESS } from "@/lib/business";

/** Answers use only facts that are settled. Anything still undecided is left out rather than guessed. */
export const FAQ: { q: string; a: string }[] = [
  {
    q: "Do I need any Excel experience?",
    a: "No. The course starts with opening a blank workbook and building from there, one step at a time.",
  },
  {
    q: "Can I try before I pay?",
    a: "Yes. Modules 1 and 2 (10 lessons) are free to read with no sign-up. Sign in free if you want your progress saved and your quiz scores recorded.",
  },
  {
    q: "Which version of Excel do I need?",
    a: "Most lessons work in any recent desktop version of Excel. A few lessons use newer functions, and those carry a badge showing the version they need.",
  },
  {
    q: "What do I get when I buy?",
    a: "Lifetime access to all 22 lessons, the quizzes and module checkpoints, the practice files, the capstone project with a step-by-step solution, a certificate when you complete the course, and email support.",
  },
  {
    q: "How long does the course take?",
    a: "The lessons add up to about 4 hours, and the capstone project about 2 more. Most people take a few weeks working an hour or so a day.",
  },
  {
    q: "What is your refund policy?",
    a: `Because the course is delivered instantly, we refund only in a few clear cases: a duplicate payment, a payment that did not unlock the course and could not be fixed, or being charged more than the displayed price. Write to ${BUSINESS.supportEmail} within ${BUSINESS.refundWindowDays} days of payment and we reply within 2 working days. The full details are on the Refund policy page.`,
  },
  {
    q: "How do I pay?",
    a: "Payments are handled by Razorpay, so you can use UPI, cards or net banking. We never see or store your card details.",
  },
  {
    q: "How do I get help if I am stuck?",
    a: `Email support is included. Write to ${BUSINESS.supportEmail}. We reply within ${BUSINESS.responseTimeHours} hours on working days.`,
  },
];
