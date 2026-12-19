export interface PaymentAccountsInput {
  gcashNumber?: string | null;
  mayaNumber?: string | null;
  bankAccountNumber?: string | null;
}

export type UsablePaymentMethod = "E_WALLET" | "BANK_TRANSFER" | "CASH";

const hasNonEmptyString = (value: unknown): boolean =>
  typeof value === "string" && value.trim().length > 0;

export function hasUsablePaymentAccount(
  accounts: unknown,
): accounts is PaymentAccountsInput {
  if (!accounts || typeof accounts !== "object") return false;

  const { gcashNumber, mayaNumber, bankAccountNumber } = accounts as Record<
    string,
    unknown
  >;

  return [gcashNumber, mayaNumber, bankAccountNumber].some(hasNonEmptyString);
}

export function hasPaymentAccountForMethod(
  accounts: unknown,
  method: string,
): boolean {
  if (method === "CASH") return true;
  if (!accounts || typeof accounts !== "object") return false;

  const { gcashNumber, mayaNumber, bankAccountNumber } = accounts as Record<
    string,
    unknown
  >;

  if (method === "E_WALLET") {
    return hasNonEmptyString(gcashNumber) || hasNonEmptyString(mayaNumber);
  }

  if (method === "BANK_TRANSFER") {
    return hasNonEmptyString(bankAccountNumber);
  }

  return false;
}

export function getMissingPaymentMethods(
  accounts: unknown,
  allowedMethods?: readonly string[] | null,
): string[] {
  const methods =
    allowedMethods && allowedMethods.length > 0 ? allowedMethods : ["CASH"];

  return methods.filter(
    (method) => !hasPaymentAccountForMethod(accounts, method),
  );
}

export function getDefaultAllowedPaymentMethods(
  accounts: unknown,
): UsablePaymentMethod[] {
  const methods: UsablePaymentMethod[] = [];

  if (hasPaymentAccountForMethod(accounts, "E_WALLET")) {
    methods.push("E_WALLET");
  }

  if (hasPaymentAccountForMethod(accounts, "BANK_TRANSFER")) {
    methods.push("BANK_TRANSFER");
  }

  methods.push("CASH");
  return methods;
}
