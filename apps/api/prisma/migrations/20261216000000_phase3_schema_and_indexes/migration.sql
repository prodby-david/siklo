ALTER TABLE "Membership"
  DROP COLUMN "preferredPaymentMethod",
  DROP COLUMN "paymentAccountDetails";

DROP INDEX IF EXISTS "Round_recipientId_idx";
DROP INDEX IF EXISTS "Activity_userId_idx";
DROP INDEX IF EXISTS "Invite_organizerId_idx";
DROP INDEX IF EXISTS "Notification_userId_isRead_idx";

CREATE INDEX "Activity_groupId_activity_createdAt_idx" ON "Activity"("groupId", "activity", "createdAt" DESC);
CREATE INDEX "Notification_userId_unread_idx" ON "Notification"("userId") WHERE "isRead" = false;

ALTER TABLE "Group"
  ADD CONSTRAINT "Group_contributionAmount_max_check" CHECK ("contributionAmount" <= 10000),
  ADD CONSTRAINT "Group_cycleDuration_max_check" CHECK ("cycleDuration" <= 10),
  ADD CONSTRAINT "Group_maxMembers_max_check" CHECK ("maxMembers" <= 50),
  ADD CONSTRAINT "Group_gracePeriodDays_max_check" CHECK ("gracePeriodDays" <= 7),
  ADD CONSTRAINT "Group_latePenaltyAmount_max_check" CHECK ("latePenaltyAmount" <= 10),
  ADD CONSTRAINT "Group_organizerFeeAmount_max_check" CHECK ("organizerFeeAmount" <= 1000),
  ADD CONSTRAINT "Group_organizerFee_participation_check" CHECK (("isOrganizerParticipating" = true AND "organizerFeeAmount" = 0) OR ("isOrganizerParticipating" = false AND "organizerFeeAmount" > 0));

ALTER TABLE "Round"
  ADD CONSTRAINT "Round_cycleNumber_check" CHECK ("cycleNumber" >= 1),
  ADD CONSTRAINT "Round_roundNumber_check" CHECK ("roundNumber" >= 1);

ALTER TABLE "Payment"
  ADD CONSTRAINT "Payment_verified_state_check" CHECK (("status" <> 'VERIFIED') OR ("verifiedAt" IS NOT NULL AND "verificationSource" IS NOT NULL));
