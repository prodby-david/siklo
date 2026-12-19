import {
  createGroupBaseSchema,
  type CreateGroupDTO,
} from "@siklo/shared-schemas";

const CREATE_GROUP_DRAFT_STORAGE_KEY = "siklo:create-group-draft";

export type CreateGroupDraftPayload = Partial<
  Pick<
    CreateGroupDTO,
    | "name"
    | "description"
    | "contributionAmount"
    | "cycleDuration"
    | "billingCycle"
    | "maxMembers"
    | "payoutSequence"
    | "gracePeriodDays"
    | "latePenaltyAmount"
    | "isOrganizerParticipating"
    | "organizerFeeAmount"
  >
>;

export type RawCreateGroupDraft = Omit<
  CreateGroupDraftPayload,
  "billingCycle" | "payoutSequence"
> & {
  billingCycle?: string;
  payoutSequence?: string;
};

const DRAFT_FIELDS = [
  "name",
  "description",
  "contributionAmount",
  "cycleDuration",
  "billingCycle",
  "maxMembers",
  "payoutSequence",
  "gracePeriodDays",
  "latePenaltyAmount",
  "isOrganizerParticipating",
  "organizerFeeAmount",
] as const;

const NUMERIC_DRAFT_FIELDS = new Set<keyof CreateGroupDraftPayload>([
  "contributionAmount",
  "cycleDuration",
  "maxMembers",
  "gracePeriodDays",
  "latePenaltyAmount",
  "organizerFeeAmount",
]);

function sanitizeDraft(raw: unknown): CreateGroupDraftPayload | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }

  const candidate = raw as Record<string, unknown>;
  const draft: CreateGroupDraftPayload = {};

  for (const field of DRAFT_FIELDS) {
    const rawValue = candidate[field];
    if (rawValue === undefined || rawValue === null) {
      continue;
    }

    if (NUMERIC_DRAFT_FIELDS.has(field)) {
      if (typeof rawValue !== "number" || !Number.isFinite(rawValue)) {
        continue;
      }
      const parsed = createGroupBaseSchema.shape[field].safeParse(
        Math.trunc(rawValue),
      );
      if (parsed.success) {
        (draft as Record<string, unknown>)[field] = parsed.data;
      }
      continue;
    }

    if (
      field === "isOrganizerParticipating" &&
      typeof rawValue !== "boolean"
    ) {
      continue;
    }

    const parsed = createGroupBaseSchema.shape[field].safeParse(rawValue);
    if (parsed.success && parsed.data !== undefined) {
      (draft as Record<string, unknown>)[field] = parsed.data;
    }
  }

  return Object.keys(draft).length > 0 ? draft : null;
}

export function saveCreateGroupDraft(draft: RawCreateGroupDraft): void {
  if (typeof window === "undefined") {
    return;
  }

  const sanitized = sanitizeDraft(draft);
  if (!sanitized) {
    return;
  }

  try {
    window.sessionStorage.setItem(
      CREATE_GROUP_DRAFT_STORAGE_KEY,
      JSON.stringify(sanitized),
    );
  } catch {
    return;
  }
}

export function consumeCreateGroupDraft(): CreateGroupDraftPayload | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.sessionStorage.getItem(CREATE_GROUP_DRAFT_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    window.sessionStorage.removeItem(CREATE_GROUP_DRAFT_STORAGE_KEY);
    return sanitizeDraft(JSON.parse(raw));
  } catch {
    return null;
  }
}
