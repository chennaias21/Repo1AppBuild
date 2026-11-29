/**
 * Business details shown on the policy and contact pages.
 *
 * ▶ ACTION REQUIRED before going live: replace every value marked TO BE FILLED.
 * Razorpay checks these pages during account activation, and the details here
 * must match what you register with them.
 */
export const BUSINESS = {
  /** Trading name shown across the site. */
  name: "SkillSopan",

  /** Registered legal entity name, if different from the trading name. */
  legalName: "Sai Gupta Chenna",

  /** Full registered address including city, state and PIN code. */
  address: "",

  /** Support email address customers can actually reach you on. */
  supportEmail: "Excelmastery26@gmail.com",

  /** Support phone number including country code. */
  supportPhone: "",

  /** Hours during which you respond to support requests. */
  supportHours: "Monday to Friday, 10:00 AM – 6:00 PM IST",

  /** How many hours you commit to responding within. */
  responseTimeHours: 48,

  /** Days after payment within which a refund request must be made. Keep this consistent with what you tell Razorpay. */
  refundWindowDays: 7,

  /** Date the policies were last reviewed. Update when you edit them. */
  policiesLastUpdated: "29 November 2026",
} as const;
