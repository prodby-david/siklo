# Next Feature Spec

Spec **only the single ~1-day slice** you are building right now. When it's merged, overwrite this file with the next slice from [feature-map.md](./feature-map.md).

---

## Active Slice: Ledger & Trust Hardening — Slice 1

**Goal:** Stop S3 proof keys from being reused or accidentally deleted across rounds, and close the rejected-payment penalty-clock loophole so actual charges match the dashboard.

### Screen → API → Data

1. **Scoped S3 Proof Keys (`packages/shared-schemas` + `apps/api`):**
   - Include the target resource scope (`groupId`/`roundId` for payment & disbursement proofs; `paymentId` for rejection proofs) in keys minted by [`UploadsService.buildKeyPrefix`](../apps/api/src/modules/uploads/uploads.service.ts) and verified by [`UploadsService.validateUploadedImage`](../apps/api/src/modules/uploads/uploads.service.ts).
   - Update S3 key validation regex in [`identifier.schema.ts`](../packages/shared-schemas/src/common/identifier.schema.ts) (and [`upload.schema.ts`](../packages/shared-schemas/src/uploads/upload.schema.ts) if needed) so proof keys must match the exact target round/payment.
   - Verify [`PaymentsSubmissionService`](../apps/api/src/modules/payments/services/payments-submission.service.ts) only deletes an old proof object scoped to that exact payment/round.
2. **Consistent Late-Penalty Clock (`apps/api`):**
   - Fix [`PaymentsSubmissionService.submitPayment`](../apps/api/src/modules/payments/services/payments-submission.service.ts) so resubmitting a `REJECTED` payment does not freeze `penaltyReferenceTime` forever at the original `createdAt` (use current submission time `now`—or document an explicit grace rule—and keep it identical in [`PaymentsScheduleService`](../apps/api/src/modules/payments/services/payments-schedule.service.ts) `GET /payments/nearest-due`).
3. **Frontend Sanity Check (`apps/web`):**
   - Confirm [`PaymentSubmissionModal.tsx`](../apps/web/src/features/payments/components/modals/PaymentSubmissionModal.tsx), [`DisbursePayoutModal.tsx`](../apps/web/src/features/payments/components/modals/DisbursePayoutModal.tsx), and [`PaymentRejectionReasonModal.tsx`](../apps/web/src/features/payments/components/modals/PaymentRejectionReasonModal.tsx) upload and display scoped proofs cleanly with no regressions.

### Out of Scope (Stays in Slice 2 / Slice 3)
- PHT vs. UTC deadline calculation changes.
- Intra-cycle round ordering (`Turn k` disbursed/received before `Turn k+1`).
- Live organizer payment details sync or frontend copy/error-state updates.

### Done Checklist
- [ ] `pnpm shared:build`
- [ ] `pnpm --filter shared-schemas test`
- [ ] `pnpm --filter api test` (add regression tests for cross-round proof rejection & rejected-payment penalty math)
- [ ] `pnpm api:lint` and `pnpm web:lint`
- [ ] Try submitting, rejecting, and resubmitting a proof end-to-end in the browser
- [ ] Merge, check off Slice 1 in [feature-map.md](./feature-map.md), and update [README.md](./README.md) only if something fundamental changed

---

## Template for Future Slices (Copy & Overwrite Above)

```markdown
## Active Slice: <Feature Name — Slice N>

**Goal:** <1–2 sentences on the user problem this solves.>

### Screen → API → Data
1. **Data / Shared Schema:** <schema or migration change>
2. **API:** <endpoint + service behavior>
3. **Screen:** <UI route/component + states>

### Out of Scope
- <What stays out so this ships in ~1 day>

### Done Checklist
- [ ] Build, tests, and lint pass
- [ ] Manual browser check done
- [ ] Merged, feature-map.md updated, README.md updated if needed
```
