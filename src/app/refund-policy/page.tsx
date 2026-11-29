import type { Metadata } from "next";
import PolicyPage from "@/components/PolicyPage";
import { BUSINESS } from "@/lib/business";

export const metadata: Metadata = {
  title: "Refund and Cancellation Policy",
};

export default function RefundPolicyPage() {
  return (
    <PolicyPage
      title="Refund and Cancellation Policy"
      intro="SkillSopan is a digital course. Access is delivered immediately and in full when your payment is confirmed, so it cannot be returned. This policy explains the situations in which we refund you, and how to ask."
      sections={[
        {
          heading: "1. Try before you buy",
          paragraphs: [
            "The first 12 lessons are free, with no payment or card details needed. Please work through them first, so you know exactly what you are buying.",
          ],
        },
        {
          heading: "2. When we will refund you",
          paragraphs: ["We will refund you in these situations:"],
          bullets: [
            "Duplicate payment: you were charged more than once for the same course on the same account. We refund the extra payment in full.",
            `Paid but not unlocked: your payment was successful but the course did not unlock, and we could not fix it after you contacted us at ${BUSINESS.supportEmail}. We refund the payment in full.`,
            "Charged more than the displayed price: the amount debited from you was higher than the price shown on the payment screen. We refund the difference.",
          ],
        },
        {
          heading: "3. When we cannot refund",
          paragraphs: ["Because access is immediate, we cannot refund in these situations:"],
          bullets: [
            "You changed your mind, or no longer wish to continue, after the course was unlocked.",
            "You did not use, finish or find time for the course.",
            "The course was different from what you expected in difficulty, pace or style.",
            "A promotional or discount code ended, or was fully used, before you bought.",
            "Your account was shared, or course materials were copied or redistributed. In this case we may also remove access.",
          ],
        },
        {
          heading: "4. If your payment failed but money left your account",
          paragraphs: [
            "Sometimes a payment fails after the bank has already debited the amount. In that case the bank or Razorpay normally returns the money to you automatically, usually within 5 to 7 working days. If it has not returned after that, email us with your payment details and we will help you trace it.",
            "Please do not pay a second time while you wait. Check your dashboard first.",
          ],
        },
        {
          heading: "5. How to request a refund",
          bullets: [
            `Email ${BUSINESS.supportEmail} within ${BUSINESS.refundWindowDays} days of the payment.`,
            "Write from the email address you registered with.",
            "Include your payment ID (it is on your payment confirmation email and receipt) and a short description of the problem.",
          ],
        },
        {
          heading: "6. How refunds are processed",
          paragraphs: [
            "We reply to every request within 2 working days.",
            "Approved refunds go back through Razorpay to the original payment method. We cannot refund to a different account or method. Banks usually take 5 to 7 working days to show the amount, and the exact time depends on your bank.",
            "When a refund is processed, your access to the course ends, and any certificate issued to you is withdrawn.",
          ],
        },
        {
          heading: "7. Cancellation",
          paragraphs: [
            "This is a one-time purchase and not a subscription. There is nothing to cancel, and no further amount will ever be charged automatically.",
          ],
        },
      ]}
    />
  );
}
