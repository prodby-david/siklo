import type { PolicySection } from "../types/policy.types";

export const termsSections: PolicySection[] = [
  {
    id: "agreement-to-terms",
    title: "1. Agreement to Terms & Operator Notice",
    paragraphs: [
      "Siklo is independently operated in the Philippines by John David Gaspar as a non-commercial MVP web application. It is not a registered corporation, bank, or licensed financial entity.",
      "By creating an account or using Siklo, you agree to be bound by these Terms of Service and acknowledge our Privacy Policy. If you do not agree, do not use the application.",
    ],
  },
  {
    id: "eligibility",
    title: "2. Eligibility",
    paragraphs: [
      "You must be at least 18 years old and legally capable of entering agreements under Philippine law to create an account or participate in a Paluwagan ledger on Siklo.",
    ],
  },
  {
    id: "financial-disclaimer",
    title: "3. Financial Disclaimer & Non-Custodial Scope",
    paragraphs: [
      "Siklo is a digital tracking tool and shared ledger for managing rotating savings and credit associations (locally known as Paluwagan).",
      "Siklo is NOT a bank, financial institution, trust, credit agency, investment platform, or licensed operator of a payment system. We do not hold, pool, receive, transfer, invest, or process physical or digital funds, and we make no guarantee or promise of financial returns.",
      "Members transfer contributions directly to their group organizer outside Siklo, and the organizer verifies proofs and distributes pooled payouts directly to each scheduled beneficiary outside Siklo. Siklo acts solely as a ledger of record recording Payment Submitted, Payment Verified, Payout Recorded, and Payout Confirmed.",
    ],
  },
  {
    id: "group-rules-default",
    title: "4. Group Management & Defaults",
    paragraphs: [
      "Group organizers are responsible for configuring group rules, payout turns, and contribution amounts, verifying member payment receipts, and distributing pooled payouts directly to scheduled beneficiaries outside Siklo. Beneficiaries are responsible for confirming payout receipt accurately on the ledger once funds are received.",
      "Siklo and its operator are not responsible or liable for any member defaults, unpaid contributions, payout disputes, fraudulent receipts, or administrative mistakes made within a group.",
      "Members participate at their own risk and are responsible for establishing mutual trust before joining any shared ledger.",
    ],
  },
  {
    id: "user-conduct",
    title: "5. User Accounts, Conduct & AI Assistant",
    paragraphs: [
      "You must provide accurate and complete information when registering an account and safeguard your login credentials. You agree not to disclose your password to any third party.",
      "You may not use Siklo for illegal purposes, fraudulent record keeping, public investment solicitation, or money laundering activities.",
      "Where available, the Premium AI assistant provides informational group-drafting suggestions only. AI outputs are not financial, legal, or regulatory advice, and any group created remains your responsibility to review and confirm.",
    ],
  },
  {
    id: "future-paid-plans",
    title: "6. Service Availability & Future Paid Plans",
    paragraphs: [
      "Siklo currently operates without live online billing. If paid subscriptions or commercial features are introduced in the future, updated commercial terms, pricing, cancellation/refund rules, and applicable Philippine business disclosures will be published before any payment is collected.",
    ],
  },
  {
    id: "limitation-of-liability",
    title: "7. Limitation of Liability",
    paragraphs: [
      "Siklo is provided on an 'as-is' and 'as-available' basis without warranties of any kind, whether express or implied.",
      "To the maximum extent permitted by Philippine law, Siklo and John David Gaspar shall not be liable for any direct, indirect, incidental, special, or consequential damages resulting from user defaults, disputes, or app downtime.",
    ],
  },
  {
    id: "governing-law",
    title: "8. Governing Law & Contact",
    paragraphs: [
      "These Terms shall be governed by and construed in accordance with the laws of the Republic of the Philippines, without regard to its conflict of law principles.",
      "Questions regarding these Terms or account concerns may be sent to support@siklo.ph.",
    ],
  },
];
