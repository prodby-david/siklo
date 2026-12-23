import { PolicySection } from "../types/policy.types";

export const privacySections: PolicySection[] = [
  {
    id: "introduction",
    title: "1. Introduction & Data Controller",
    paragraphs: [
      "Welcome to Siklo. Siklo is independently operated in the Philippines by John David Gaspar as a non-commercial MVP digital ledger for Paluwagan groups. It is not a registered corporation, bank, or licensed financial institution.",
      "For purposes of the Philippine Data Privacy Act of 2012 (Republic Act No. 10173), John David Gaspar acts as the Personal Information Controller and privacy compliance contact. You may reach us regarding this Privacy Policy or your personal data at support@siklo.ph.",
    ],
  },
  {
    id: "information-we-collect",
    title: "2. Information We Collect",
    paragraphs: [
      "Account Data: When you create an account, we collect your name, email address, Philippine mobile contact number (09 format), hashed password, optional profile picture, and records of when you accepted our Terms of Service and Privacy Policy (including the policy version).",
      "Payment Account & Ledger Data: If provided, we store optional receiving account details (GCash, Maya, or bank account names and numbers), group rules, member lists, payout schedules, payment and payout statuses (Payment Submitted, Payment Verified, Rejected, Payout Recorded, and Payout Confirmed), reference numbers, notes, and uploaded proof images (payment, rejection, and disbursement proofs).",
      "AI Assistant Data: If your account uses the Premium AI assistant, messages you submit to the chat feature are processed to generate group-drafting suggestions and responses. Please do not submit unnecessary government IDs, passwords, or unrelated sensitive personal information in chat.",
      "Technical Data: We collect standard operational and security logs, including IP addresses, request paths (without query strings), request identifiers, and browser/device information, to protect accounts, apply rate limits, and maintain reliability.",
    ],
  },
  {
    id: "purpose-lawful-basis",
    title: "3. Purpose & Lawful Basis",
    paragraphs: [
      "We process personal data to operate Siklo's shared ledger, verify identity and group permissions, deliver real-time in-app notifications, prevent fraud and abuse, and respond to support or deletion requests.",
      "Processing is grounded in your affirmative consent at sign up, performance of the service you requested, legitimate interests in platform security and ledger integrity, and compliance with applicable Philippine law.",
    ],
  },
  {
    id: "processors-and-transfers",
    title: "4. Third-Party & Cross-Border Processors",
    paragraphs: [
      "Siklo relies on infrastructure and service providers to host its database, cache/rate-limiting service (Redis), and web/API servers. Messages sent to the Premium AI assistant are transmitted to Google's Gemini API for response generation.",
      "Some infrastructure or AI providers may process data on servers located outside the Philippines. We limit shared data to what is required to deliver the feature and apply technical safeguards before transmission.",
    ],
  },
  {
    id: "data-sharing",
    title: "5. Group Transparency & Data Disclosure",
    paragraphs: [
      "Controlled Group Visibility: Within a Paluwagan group, members can view fellow members' names, payout queue positions, and ledger statuses for collective accountability. Sensitive details are restricted: invite codes are visible only to the organizer; member payment account details are visible only to that member and the organizer; payment proofs, reference numbers, and rejection details are restricted to the payer and organizer; and disbursement proofs, references, and receipt notes are restricted to the designated beneficiary and organizer.",
      "No Commercial Selling: We do not sell, rent, or trade your personal information to third parties for marketing or advertising.",
      "Legal Requirements: We may disclose information when required by Philippine law, court order, or valid request from authorized public authorities.",
    ],
  },
  {
    id: "data-security",
    title: "6. Data Security",
    paragraphs: [
      "We implement administrative and technical safeguards aligned with RA 10173, including bcrypt password hashing, HttpOnly cookie sessions with server-side session revocation, origin and CSRF protections, security headers, rate limiting, role-based access controls, raster image header validation, and client-side EXIF metadata stripping on uploaded receipt images.",
      "No method of internet transmission or electronic storage is completely immune from risk, so we cannot guarantee absolute security.",
    ],
  },
  {
    id: "data-retention",
    title: "7. Data Retention & Disposal",
    paragraphs: [
      "We retain personal account data for as long as your account remains active.",
      "Upon a verified account deletion request sent to support@siklo.ph, personal profile details (such as your name, email address, contact number, avatar, and payment account details) will be anonymized or removed within 30 days. Non-identifying group ledger entries may be preserved only as needed to maintain historical accuracy and transparency for co-members. Automated host backups expire on their routine rotation schedule.",
    ],
  },
  {
    id: "data-privacy-rights",
    title: "8. Your Data Privacy Rights (RA 10173)",
    paragraphs: [
      "Subject to applicable law and reasonable identity verification, you have the right to be informed, access your personal data, object to processing, request erasure or blocking, rectify inaccurate data, request data portability, seek damages where applicable, and lodge a complaint with the National Privacy Commission (NPC) of the Philippines.",
      "You can view and update your account details anytime in Settings. To request deletion, export, or other privacy rights not yet self-service, email support@siklo.ph from your registered email address.",
    ],
  },
  {
    id: "breach-and-updates",
    title: "9. Breach Notification & Policy Updates",
    paragraphs: [
      "If a personal data breach occurs that is likely to affect your rights and freedoms, we will assess the incident promptly and notify affected users and the National Privacy Commission within the timeframes required by applicable NPC rules.",
      "We may update this Privacy Policy as Siklo evolves. Revisions take effect when published on this page with an updated Last Updated date and Policy Version.",
    ],
  },
];
