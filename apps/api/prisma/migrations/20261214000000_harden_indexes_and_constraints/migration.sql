DROP INDEX "Activity_groupId_idx";
DROP INDEX "Notification_userId_idx";
DROP INDEX "Invite_inviteeId_status_idx";

CREATE INDEX "Group_organizerId_idx" ON "Group"("organizerId");
CREATE INDEX "Round_groupId_status_cycleNumber_roundNumber_idx" ON "Round"("groupId", "status", "cycleNumber", "roundNumber");
CREATE INDEX "Round_recipientId_idx" ON "Round"("recipientId");
CREATE INDEX "Payment_roundId_status_idx" ON "Payment"("roundId", "status");
CREATE INDEX "Payment_groupId_status_createdAt_idx" ON "Payment"("groupId", "status", "createdAt");
CREATE INDEX "Payment_groupId_userId_status_idx" ON "Payment"("groupId", "userId", "status");
CREATE INDEX "Activity_groupId_createdAt_idx" ON "Activity"("groupId", "createdAt" DESC);
CREATE INDEX "Notification_userId_createdAt_idx" ON "Notification"("userId", "createdAt" DESC);
CREATE INDEX "Notification_userId_isRead_idx" ON "Notification"("userId", "isRead");
CREATE INDEX "Invite_inviteeId_status_createdAt_idx" ON "Invite"("inviteeId", "status", "createdAt" DESC);

ALTER TABLE "Group"
  ADD CONSTRAINT "Group_contributionAmount_check" CHECK ("contributionAmount" > 0),
  ADD CONSTRAINT "Group_cycleDuration_check" CHECK ("cycleDuration" >= 1),
  ADD CONSTRAINT "Group_maxMembers_check" CHECK ("maxMembers" >= 3),
  ADD CONSTRAINT "Group_gracePeriodDays_check" CHECK ("gracePeriodDays" >= 0),
  ADD CONSTRAINT "Group_latePenaltyAmount_check" CHECK ("latePenaltyAmount" >= 0),
  ADD CONSTRAINT "Group_organizerFeeAmount_check" CHECK ("organizerFeeAmount" >= 0);

ALTER TABLE "Membership"
  ADD CONSTRAINT "Membership_position_check" CHECK ("position" >= 1);

ALTER TABLE "Payment"
  ADD CONSTRAINT "Payment_baseAmount_check" CHECK ("baseAmount" > 0),
  ADD CONSTRAINT "Payment_penaltyAmount_check" CHECK ("penaltyAmount" >= 0),
  ADD CONSTRAINT "Payment_organizerFeeAmount_check" CHECK ("organizerFeeAmount" >= 0),
  ADD CONSTRAINT "Payment_totalAmount_check" CHECK ("totalAmount" = "baseAmount" + "penaltyAmount" + "organizerFeeAmount");
