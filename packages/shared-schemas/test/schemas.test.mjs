import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  createGroupSchema,
  updateGroupSchema,
  createUserSchema,
  userProfileSettingSchema,
  sendAnnouncementSchema,
  submitPaymentSchema,
  chatRequestSchema,
  hasUsablePaymentAccount,
  hasPaymentAccountForMethod,
  calculateEffectiveDeadline,
  calculateDaysOverdue,
  calculateRoundedLatePenalty,
  GROUP_RULE_LIMITS,
  COMPLETED_ROUND_STATUSES,
  VERIFIED_PAYMENT_STATUS,
  computeGroupCompletion,
  paymentAccountDetailsSchema,
} from "../dist/index.js";

const VALID_PNG_DATA_URL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk";
const VALID_JPEG_DATA_URL = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";
const VALID_WEBP_DATA_URL = "data:image/webp;base64,UklGRh4AAABXRUJQVlA4";

describe("createGroupSchema", () => {
  const validGroup = {
    name: "Siklo Family Circle",
    description: "Monthly savings pool",
    contributionAmount: 1000,
    cycleDuration: 2,
    billingCycle: "MONTHLY",
    maxMembers: 5,
    payoutSequence: "MANUAL",
    allowedPaymentMethods: ["CASH"],
    paymentDetails: "Pay in cash during meetup",
    gracePeriodDays: 2,
    latePenaltyAmount: 5,
    isOrganizerParticipating: true,
    organizerFeeAmount: 0,
  };

  it("accepts a valid group payload within GROUP_RULE_LIMITS", () => {
    const parsed = createGroupSchema.parse(validGroup);
    assert.equal(parsed.cycleDuration, 2);
    assert.equal(parsed.maxMembers, 5);
  });

  it("rejects cycleDuration exceeding GROUP_RULE_LIMITS.maxCyclesPerGroup", () => {
    const result = createGroupSchema.safeParse({
      ...validGroup,
      cycleDuration: GROUP_RULE_LIMITS.maxCyclesPerGroup + 1,
    });
    assert.equal(result.success, false);
  });

  it("rejects maxMembers below GROUP_RULE_LIMITS.minMembersPerGroup", () => {
    const result = createGroupSchema.safeParse({
      ...validGroup,
      maxMembers: GROUP_RULE_LIMITS.minMembersPerGroup - 1,
    });
    assert.equal(result.success, false);
  });

  it("caps and deduplicates allowedPaymentMethods", () => {
    const parsed = createGroupSchema.parse({
      ...validGroup,
      allowedPaymentMethods: ["CASH", "CASH"],
    });
    assert.deepEqual(parsed.allowedPaymentMethods, ["CASH"]);

    assert.equal(
      createGroupSchema.safeParse({
        ...validGroup,
        allowedPaymentMethods: ["CASH", "E_WALLET", "BANK_TRANSFER", "CASH"],
      }).success,
      false,
    );
  });
});

describe("updateGroupSchema and sendAnnouncementSchema", () => {
  it("enforces GROUP_RULE_LIMITS.minMembersPerGroup and payment method bounds on partial updates", () => {
    assert.equal(
      updateGroupSchema.safeParse({
        maxMembers: GROUP_RULE_LIMITS.minMembersPerGroup - 1,
      }).success,
      false,
    );
    assert.equal(
      updateGroupSchema.safeParse({
        maxMembers: GROUP_RULE_LIMITS.minMembersPerGroup,
      }).success,
      true,
    );
    assert.equal(
      updateGroupSchema.safeParse({
        allowedPaymentMethods: ["CASH", "CASH", "CASH", "E_WALLET"],
      }).success,
      false,
    );
    assert.deepEqual(
      updateGroupSchema.parse({
        allowedPaymentMethods: ["E_WALLET", "E_WALLET"],
      }).allowedPaymentMethods,
      ["E_WALLET"],
    );
  });

  it("trims announcements and rejects whitespace-only messages", () => {
    assert.equal(
      sendAnnouncementSchema.safeParse({ message: "   " }).success,
      false,
    );
    assert.equal(
      sendAnnouncementSchema.parse({ message: "  Meeting moved to Friday  " })
        .message,
      "Meeting moved to Friday",
    );
  });
});

describe("createUserSchema and userProfileSettingSchema", () => {
  it("omits avatarUrl from createUserSchema while retaining it on userProfileSettingSchema", () => {
    const signupParsed = createUserSchema.parse({
      name: "Juan Dela Cruz",
      email: "juan@example.com",
      password: "password123",
      contactNumber: "09171234567",
      avatarUrl: "data:image/png;base64,iVBORw0KGgo",
      acceptedPolicies: true,
    });
    assert.equal("avatarUrl" in signupParsed, false);

    const profileParsed = userProfileSettingSchema.parse({
      name: "Juan Dela Cruz",
      email: "juan@example.com",
      contactNumber: "09171234567",
      avatarUrl: VALID_PNG_DATA_URL,
    });
    assert.equal(profileParsed.avatarUrl, VALID_PNG_DATA_URL);
  });

  it("enforces 11-digit 09 mobile format for contactNumber on signup and profile", () => {
    const validBase = {
      name: "Juan Dela Cruz",
      email: "juan@example.com",
      contactNumber: "09171234567",
    };

    assert.equal(
      createUserSchema.safeParse({
        ...validBase,
        password: "password123",
        acceptedPolicies: true,
      }).success,
      true,
    );
    assert.equal(userProfileSettingSchema.safeParse(validBase).success, true);

    for (const invalidContact of ["12345678901", "0917123456"]) {
      assert.equal(
        createUserSchema.safeParse({
          ...validBase,
          password: "password123",
          contactNumber: invalidContact,
          acceptedPolicies: true,
        }).success,
        false,
      );
      assert.equal(
        userProfileSettingSchema.safeParse({
          ...validBase,
          contactNumber: invalidContact,
        }).success,
        false,
      );
    }
  });

  it("requires acceptedPolicies on createUserSchema only", () => {
    const validBase = {
      name: "Juan Dela Cruz",
      email: "juan@example.com",
      contactNumber: "09171234567",
    };

    assert.equal(
      createUserSchema.safeParse({
        ...validBase,
        password: "password123",
      }).success,
      false,
    );
    assert.equal(
      createUserSchema.safeParse({
        ...validBase,
        password: "password123",
        acceptedPolicies: false,
      }).success,
      false,
    );
    assert.equal(userProfileSettingSchema.safeParse(validBase).success, true);
  });
});

describe("raster data URL magic-byte validation", () => {
  const validRoundId = "11111111-1111-4111-8111-111111111111";
  const baseProfile = {
    name: "Juan Dela Cruz",
    email: "juan@example.com",
    contactNumber: "09171234567",
  };

  it("accepts matching JPEG, PNG, and WebP headers", () => {
    for (const proofUrl of [
      VALID_PNG_DATA_URL,
      VALID_JPEG_DATA_URL,
      VALID_WEBP_DATA_URL,
    ]) {
      const result = submitPaymentSchema.safeParse({
        roundId: validRoundId,
        paymentMethod: "E_WALLET",
        referenceNumber: "REF-1234",
        proofUrl,
      });
      assert.equal(result.success, true, `Expected ${proofUrl} to pass`);
    }
  });

  it("rejects spoofed MIME headers and SVG payloads", () => {
    assert.equal(
      userProfileSettingSchema.safeParse({
        ...baseProfile,
        avatarUrl: "data:image/png;base64,PHN2Zz4=",
      }).success,
      false,
    );
    assert.equal(
      userProfileSettingSchema.safeParse({
        ...baseProfile,
        avatarUrl: "data:image/svg+xml;base64,PHN2Zz4=",
      }).success,
      false,
    );
    assert.equal(
      userProfileSettingSchema.safeParse({
        ...baseProfile,
        avatarUrl: "data:image/webp;base64,UklGRh4AAABBVklG",
      }).success,
      false,
    );
    assert.equal(
      userProfileSettingSchema.safeParse({
        ...baseProfile,
        avatarUrl: "",
      }).success,
      true,
    );
  });
});

describe("shared payment and penalty helpers", () => {
  it("checks usable payment accounts and method coverage", () => {
    assert.equal(hasUsablePaymentAccount(null), false);
    assert.equal(hasUsablePaymentAccount({ gcashNumber: "09171234567" }), true);
    assert.equal(
      hasPaymentAccountForMethod({ gcashNumber: "09171234567" }, "E_WALLET"),
      true,
    );
    assert.equal(
      hasPaymentAccountForMethod({ gcashNumber: "09171234567" }, "BANK_TRANSFER"),
      false,
    );
    assert.equal(hasPaymentAccountForMethod({}, "CASH"), true);
  });

  it("rounds daily late penalty accurately", () => {
    assert.equal(calculateRoundedLatePenalty(550, 5, 1), 28);
    assert.equal(calculateRoundedLatePenalty(550, 5, 3), 83);
    assert.equal(calculateRoundedLatePenalty(550, 0, 3), 0);
  });

  it("normalizes effective deadline to 23:59:59.999 UTC so sub-day startDate incurs 0 days overdue on the due date", () => {
    const targetDate = new Date("2026-10-01T14:30:00.000Z");
    const deadline = calculateEffectiveDeadline(targetDate, 2);

    assert.equal(deadline.toISOString(), "2026-10-03T23:59:59.999Z");
    assert.equal(
      calculateDaysOverdue(deadline, new Date("2026-10-03T23:59:59.999Z")),
      0,
    );
    assert.equal(
      calculateDaysOverdue(deadline, new Date("2026-10-04T00:00:00.000Z")),
      1,
    );
  });
});

describe("chatRequestSchema", () => {
  it("validates strict AI chat messages and rejects unknown properties", () => {
    assert.equal(
      chatRequestSchema.safeParse({
        messages: [
          {
            role: "user",
            parts: [{ type: "text", text: "Draft a weekly cycle" }],
          },
        ],
      }).success,
      true,
    );
    assert.equal(
      chatRequestSchema.safeParse({
        messages: [
          {
            role: "user",
            parts: [{ type: "text", text: "Hello" }],
          },
        ],
        extra: true,
      }).success,
      false,
    );
  });
});

describe("computeGroupCompletion", () => {
  it("returns incomplete empty result when group has not started", () => {
    const result = computeGroupCompletion({
      startDate: null,
      maxMembers: 3,
      cycleDuration: 1,
      payments: [{ status: VERIFIED_PAYMENT_STATUS }],
      rounds: [{ status: "RECEIVED" }],
    });

    assert.deepEqual(result, {
      memberCount: 0,
      totalRequiredPayments: 0,
      verifiedPayments: 0,
      totalRequiredPayouts: 0,
      paidRounds: 0,
      isFullyCollected: false,
      isFullyDistributed: false,
      isComplete: false,
    });
  });

  it("marks a single-cycle group complete when all contributions and RECEIVED rounds exist", () => {
    const result = computeGroupCompletion({
      startDate: new Date("2026-01-01T00:00:00.000Z"),
      organizerId: "org-1",
      organizerFeeAmount: 0,
      memberships: [{ userId: "org-1" }, { userId: "mem-2" }],
      cycleDuration: 1,
      payments: Array.from({ length: 4 }, () => ({
        status: VERIFIED_PAYMENT_STATUS,
      })),
      rounds: [{ status: "RECEIVED" }, { status: "RECEIVED" }],
    });

    assert.equal(result.memberCount, 2);
    assert.equal(result.totalRequiredPayments, 4);
    assert.equal(result.totalRequiredPayouts, 2);
    assert.equal(result.paidRounds, 2);
    assert.equal(result.isFullyCollected, true);
    assert.equal(result.isFullyDistributed, true);
    assert.equal(result.isComplete, true);
  });

  it("gates completion on full cycleDuration counts for multi-cycle groups", () => {
    const baseInput = {
      startDate: new Date("2026-01-01T00:00:00.000Z"),
      organizerId: "org-1",
      organizerFeeAmount: 0,
      memberships: [{ userId: "org-1" }, { userId: "mem-2" }],
      cycleDuration: 2,
    };

    const afterCycleOne = computeGroupCompletion({
      ...baseInput,
      payments: Array.from({ length: 4 }, () => ({
        status: VERIFIED_PAYMENT_STATUS,
      })),
      rounds: [{ status: "RECEIVED" }, { status: "RECEIVED" }],
    });

    assert.equal(afterCycleOne.totalRequiredPayments, 8);
    assert.equal(afterCycleOne.totalRequiredPayouts, 4);
    assert.equal(afterCycleOne.isFullyCollected, false);
    assert.equal(afterCycleOne.isFullyDistributed, false);
    assert.equal(afterCycleOne.isComplete, false);

    const afterCycleTwo = computeGroupCompletion({
      ...baseInput,
      payments: Array.from({ length: 8 }, () => ({
        status: VERIFIED_PAYMENT_STATUS,
      })),
      rounds: Array.from({ length: 4 }, () => ({ status: "RECEIVED" })),
    });

    assert.equal(afterCycleTwo.isFullyCollected, true);
    assert.equal(afterCycleTwo.isFullyDistributed, true);
    assert.equal(afterCycleTwo.isComplete, true);
  });

  it("requires verified organizerFeeAmount from every non-organizer member", () => {
    const incompleteFees = computeGroupCompletion({
      startDate: new Date("2026-01-01T00:00:00.000Z"),
      organizerId: "org-1",
      organizerFeeAmount: 50,
      memberships: [{ userId: "mem-1" }, { userId: "mem-2" }],
      cycleDuration: 1,
      payments: [
        {
          status: VERIFIED_PAYMENT_STATUS,
          userId: "mem-1",
          organizerFeeAmount: 50,
        },
        {
          status: VERIFIED_PAYMENT_STATUS,
          userId: "mem-1",
          organizerFeeAmount: 0,
        },
        {
          status: VERIFIED_PAYMENT_STATUS,
          userId: "mem-2",
          organizerFeeAmount: 25,
        },
        {
          status: VERIFIED_PAYMENT_STATUS,
          userId: "mem-2",
          organizerFeeAmount: 0,
        },
      ],
      rounds: [{ status: "RECEIVED" }, { status: "RECEIVED" }],
    });

    assert.equal(incompleteFees.isFullyCollected, false);
    assert.equal(incompleteFees.isFullyDistributed, true);
    assert.equal(incompleteFees.isComplete, false);

    const completeFees = computeGroupCompletion({
      startDate: new Date("2026-01-01T00:00:00.000Z"),
      organizerId: "org-1",
      organizerFeeAmount: 50,
      memberships: [{ userId: "mem-1" }, { userId: "mem-2" }],
      cycleDuration: 1,
      payments: [
        {
          status: VERIFIED_PAYMENT_STATUS,
          userId: "mem-1",
          organizerFeeAmount: 50,
        },
        {
          status: VERIFIED_PAYMENT_STATUS,
          userId: "mem-1",
          organizerFeeAmount: 0,
        },
        {
          status: VERIFIED_PAYMENT_STATUS,
          userId: "mem-2",
          organizerFeeAmount: 50,
        },
        {
          status: VERIFIED_PAYMENT_STATUS,
          userId: "mem-2",
          organizerFeeAmount: 0,
        },
      ],
      rounds: [{ status: "RECEIVED" }, { status: "RECEIVED" }],
    });

    assert.equal(completeFees.isFullyCollected, true);
    assert.equal(completeFees.isComplete, true);
  });

  it("does not treat PAID round status as RECEIVED completion", () => {
    assert.equal(COMPLETED_ROUND_STATUSES.has("PAID"), false);

    const result = computeGroupCompletion({
      startDate: new Date("2026-01-01T00:00:00.000Z"),
      memberships: [{ userId: "mem-1" }, { userId: "mem-2" }],
      cycleDuration: 1,
      payments: Array.from({ length: 4 }, () => ({
        status: VERIFIED_PAYMENT_STATUS,
      })),
      rounds: [{ status: "PAID" }, { status: "DISBURSED" }],
    });

    assert.equal(result.paidRounds, 0);
    assert.equal(result.isFullyDistributed, false);
    assert.equal(result.isComplete, false);
  });
});

describe("paymentAccountDetailsSchema", () => {
  it("accepts 11-digit 09 e-wallet numbers and 7-15 digit bank account numbers", () => {
    assert.equal(
      paymentAccountDetailsSchema.safeParse({
        gcashName: "Juan Dela Cruz",
        gcashNumber: "09171234567",
      }).success,
      true,
    );
    assert.equal(
      paymentAccountDetailsSchema.safeParse({
        bankName: "BDO",
        bankAccountNumber: "1234567890",
      }).success,
      true,
    );
  });

  it("rejects 10-digit or non-09 e-wallet numbers", () => {
    assert.equal(
      paymentAccountDetailsSchema.safeParse({
        gcashNumber: "0917123456",
      }).success,
      false,
    );
    assert.equal(
      paymentAccountDetailsSchema.safeParse({
        mayaNumber: "12345678901",
      }).success,
      false,
    );
  });
});
