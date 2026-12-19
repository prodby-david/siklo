import {
  User,
  Lock,
  CreditCard,
  Wallet,
  Landmark,
  ShieldCheck,
  Building2,
} from "lucide-react";
import type { SettingsTab } from "../types/settings.types";
import type { PaymentAccountSectionConfig } from "../types/payment-settings.types";

export const SETTINGS_TABS: SettingsTab[] = [
  {
    id: "profile",
    label: "Profile Settings",
    icon: User,
  },
  {
    id: "security",
    label: "Login & Security",
    icon: Lock,
  },
  {
    id: "payments",
    label: "Payment & Payout",
    icon: CreditCard,
  },
];

export const PAYMENT_ACCOUNT_SECTIONS: PaymentAccountSectionConfig[] = [
  {
    id: "gcash",
    title: "GCash Account",
    icon: Wallet,
    fields: [
      {
        name: "gcashName",
        label: "Account Holder Name",
        placeholder: "e.g. Juan Dela Cruz",
        icon: User,
      },
      {
        name: "gcashNumber",
        label: "GCash Mobile Number (11 digits)",
        placeholder: "e.g. 09171234567",
        maxLength: 11,
        inputMode: "numeric",
        icon: ShieldCheck,
      },
    ],
  },
  {
    id: "maya",
    title: "Maya Account",
    icon: Wallet,
    fields: [
      {
        name: "mayaName",
        label: "Account Holder Name",
        placeholder: "e.g. Juan Dela Cruz",
        icon: User,
      },
      {
        name: "mayaNumber",
        label: "Maya Mobile Number (11 digits)",
        placeholder: "e.g. 09187654321",
        maxLength: 11,
        inputMode: "numeric",
        icon: ShieldCheck,
      },
    ],
  },
  {
    id: "bank",
    title: "Bank Transfer",
    icon: Landmark,
    fields: [
      {
        name: "bankName",
        label: "Bank Name",
        placeholder: "e.g. BDO, BPI, UnionBank",
        icon: Building2,
      },
      {
        name: "bankAccountNumber",
        label: "Bank Account Number (7-15 digits)",
        placeholder: "e.g. 123456789012",
        maxLength: 15,
        inputMode: "numeric",
        icon: CreditCard,
      },
    ],
  },
];
