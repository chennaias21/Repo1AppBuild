import type { Metadata } from "next";
import PolicyPage from "@/components/PolicyPage";
import { BUSINESS } from "@/lib/business";

export const metadata: Metadata = {
  title: "Terms and Conditions",
};

export default function TermsPage() {
  return (
    <PolicyPage
      title="Terms and Conditions"
      intro={`These terms govern your use of ${BUSINESS.name} and any purchase you make on this website. By registering for an account or purchasing the course, you agree to them and to our Privacy Policy and Refund Policy.`}
      sections={[
        {
          heading: "1. About us",
          paragraphs: [
            `${BUSINESS.name} is operated by ${BUSINESS.legalName}${BUSINESS.address ? `, ${BUSINESS.address}` : ""}. You can contact us at ${BUSINESS.supportEmail}.`,
          ],
        },
        {
          heading: "2. What you are buying",
          paragraphs: [
            `The ${BUSINESS.name} course is a self-paced online Excel training programme delivered through this website. Purchase gives you lifetime access to all lessons, quizzes, module assessments, practice files and capstone projects, and a certificate on completing the course.`,
            "Access is granted to the individual who registered and paid. It is personal and non-transferable.",
            "Lifetime access means access for as long as SkillSopan operates the course. If we ever decide to discontinue the course, we will give you at least 30 days' notice by email.",
            "The certificate is a certificate of completion issued by SkillSopan. It is not a degree, diploma or accredited qualification, and it is not issued, endorsed or recognised by Microsoft or any university or government body.",
          ],
        },
        {
          heading: "3. Registration and your account",
          bullets: [
            "You must be 18 or older to register and buy. If you are younger, a parent or guardian must register and buy on your behalf and supervise your use.",
            "You must provide accurate details — name, email address and mobile number — when registering.",
            "You are responsible for keeping your password and your registered email secure.",
            "You may not share your account, password or course materials with anyone else.",
            "We may suspend or terminate accounts that share access, attempt to bypass payment, or misuse the platform.",
          ],
        },
        {
          heading: "4. Pricing and payment",
          paragraphs: [
            "The price is shown on the Pricing page and at checkout, inclusive of applicable taxes. Payments are processed by Razorpay, and we do not store your card or banking details at any point.",
            "Introductory pricing: because this is the launch of the course, it is currently offered at a special introductory price that is far below the price we expect to charge later. This price is available for an introductory period only. We may increase or otherwise change the price at any time in the future, and the price shown at checkout when you pay is the price that applies to you.",
            "Discount codes, such as the launch code shown on our website, are offered in limited numbers or for a limited time. We may change or withdraw a code at any time, and a code cannot be applied to a payment already made.",
            "A change in price never affects a purchase already completed. Anyone who has bought the course keeps the access described in these terms.",
            "Full course access is granted only after payment is confirmed by the payment gateway. Refunds are handled only as set out in our Refund and Cancellation Policy.",
          ],
        },
        {
          heading: "5. Intellectual property",
          paragraphs: [
            `All course content — text, videos, exercises, templates and downloadable materials — is the intellectual property of ${BUSINESS.legalName} and is protected by copyright.`,
            "You may use the materials for your own learning. You may not copy, redistribute, resell, publish, or use them to deliver training to others without our written permission.",
          ],
        },
        {
          heading: "6. Acceptable use",
          bullets: [
            "Do not attempt to gain unauthorised access to any part of the platform or another user's account.",
            "Do not download, scrape, record, or redistribute course content.",
            "Do not use the platform for any unlawful purpose.",
          ],
        },
        {
          heading: "7. Availability",
          paragraphs: [
            "We aim to keep the platform available at all times but do not guarantee uninterrupted access. Access may be temporarily unavailable for maintenance, updates, or reasons beyond our control.",
            "Course content may be updated, improved, or reorganised over time. We will not reduce the substance of what you purchased.",
            "The course relies on third-party services such as payment, hosting, database and email providers. We are not responsible for interruptions in those services that are outside our reasonable control.",
          ],
        },
        {
          heading: "8. Limitation of liability",
          paragraphs: [
            "The course is educational material provided in good faith. We do not guarantee any specific employment, business, or financial outcome from completing it.",
            "Microsoft and Excel are trademarks of Microsoft Corporation. SkillSopan is an independent course. It is not affiliated with, sponsored by or endorsed by Microsoft. Excel features and menus may differ between versions and may change over time.",
            "To the extent permitted by law, our total liability in connection with the course is limited to the amount you paid for it. Nothing in these terms limits any right you have as a consumer under Indian law that cannot be limited.",
          ],
        },
        {
          heading: "9. Changes to these terms",
          paragraphs: [
            "We may update these terms from time to time. The version published on this page at the time of your purchase applies to that purchase. Material changes will be noted by updating the date at the top of this page.",
          ],
        },
        {
          heading: "10. Governing law and disputes",
          paragraphs: [
            "These terms are governed by the laws of India.",
            `If you have a complaint, please write to ${BUSINESS.supportEmail} first. We will do our best to resolve it within 30 days.`,
            "If a dispute cannot be resolved that way, it will be subject to the courts at Mumbai, Maharashtra, India, without affecting any right you have as a consumer to approach a consumer commission or court in the place where you live or work.",
          ],
        },
      ]}
    />
  );
}
