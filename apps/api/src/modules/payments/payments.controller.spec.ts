import { GUARDS_METADATA } from '@nestjs/common/constants';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { RATE_LIMIT_POLICY_KEY } from '@/commons/decorators/rate-limit.decorator';
import { JwtAuthGuard } from '@/commons/guards/jwt-auth.guard';
import { RateLimitGuard } from '@/commons/guards/rate-limit.guard';
import { PrismaService } from '@/database/prisma.service';
import { RateLimitService } from '@/infrastructure/rate-limit/rate-limit.service';
import { PaymentsController } from './payments.controller';
import { PaymentsPayoutService } from './services/payments-payout.service';
import { PaymentsScheduleService } from './services/payments-schedule.service';
import { PaymentsSubmissionService } from './services/payments-submission.service';

describe('PaymentsController', () => {
  let controller: PaymentsController;
  let submissionService: {
    submitPayment: jest.Mock;
    verifyPayment: jest.Mock;
    rejectPayment: jest.Mock;
  };
  let scheduleService: {
    getPendingPayments: jest.Mock;
    getNearestUnpaidContribution: jest.Mock;
  };
  let payoutService: {
    disbursePayout: jest.Mock;
    confirmPayoutReceipt: jest.Mock;
  };

  beforeEach(async () => {
    submissionService = {
      submitPayment: jest.fn().mockResolvedValue({ id: 'pay-1' }),
      verifyPayment: jest.fn().mockResolvedValue({ status: 'VERIFIED' }),
      rejectPayment: jest.fn().mockResolvedValue({ status: 'REJECTED' }),
    };
    scheduleService = {
      getPendingPayments: jest.fn().mockResolvedValue([]),
      getNearestUnpaidContribution: jest
        .fn()
        .mockResolvedValue({ amount: 500 }),
    };
    payoutService = {
      disbursePayout: jest.fn().mockResolvedValue({ status: 'DISBURSED' }),
      confirmPayoutReceipt: jest.fn().mockResolvedValue({ status: 'RECEIVED' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [PaymentsController],
      providers: [
        { provide: PaymentsSubmissionService, useValue: submissionService },
        { provide: PaymentsScheduleService, useValue: scheduleService },
        { provide: PaymentsPayoutService, useValue: payoutService },
        { provide: RateLimitService, useValue: { consumePolicy: jest.fn() } },
        { provide: JwtService, useValue: { verifyAsync: jest.fn() } },
        {
          provide: PrismaService,
          useValue: { user: { findUnique: jest.fn() } },
        },
      ],
    }).compile();

    controller = module.get<PaymentsController>(PaymentsController);
  });

  it('delegates contribution, verification, schedule, and payout calls', async () => {
    const submitDto = {
      roundId: 'round-1',
      paymentMethod: 'CASH' as const,
      referenceNumber: '',
      proofUrl: '',
    };
    const disburseDto = {
      roundId: 'round-1',
      paymentMethod: 'CASH' as const,
      referenceNumber: '',
      proofUrl: '',
    };
    const confirmDto = { roundId: 'round-1' };

    await controller.submitPayment(submitDto, 'user-1');
    await controller.verifyPayment('pay-1', 'org-1');
    await controller.rejectPayment(
      'pay-1',
      { rejectionReason: 'Blurry screenshot' },
      'org-1',
    );
    await controller.getPendingPayments('group-1', 'org-1');
    await controller.getNearestUnpaidContribution('user-1');
    await controller.disbursePayout(disburseDto, 'org-1');
    await controller.confirmPayoutReceipt(confirmDto, 'user-2');

    expect(submissionService.submitPayment).toHaveBeenCalledWith(
      submitDto,
      'user-1',
    );
    expect(submissionService.verifyPayment).toHaveBeenCalledWith(
      'pay-1',
      'org-1',
    );
    expect(submissionService.rejectPayment).toHaveBeenCalledWith(
      'pay-1',
      { rejectionReason: 'Blurry screenshot' },
      'org-1',
    );
    expect(scheduleService.getPendingPayments).toHaveBeenCalledWith(
      'group-1',
      'org-1',
    );
    expect(scheduleService.getNearestUnpaidContribution).toHaveBeenCalledWith(
      'user-1',
    );
    expect(payoutService.disbursePayout).toHaveBeenCalledWith(
      disburseDto,
      'org-1',
    );
    expect(payoutService.confirmPayoutReceipt).toHaveBeenCalledWith(
      confirmDto,
      'user-2',
    );
  });

  it('attaches JwtAuthGuard, RateLimitGuard, and payment-write policy to write routes', () => {
    const writeMethods = [
      PaymentsController.prototype.submitPayment,
      PaymentsController.prototype.verifyPayment,
      PaymentsController.prototype.rejectPayment,
      PaymentsController.prototype.disbursePayout,
      PaymentsController.prototype.confirmPayoutReceipt,
    ];

    for (const method of writeMethods) {
      expect(Reflect.getMetadata(GUARDS_METADATA, method)).toEqual([
        JwtAuthGuard,
        RateLimitGuard,
      ]);
      expect(Reflect.getMetadata(RATE_LIMIT_POLICY_KEY, method)).toBe(
        'payment-write',
      );
    }

    expect(
      Reflect.getMetadata(
        GUARDS_METADATA,
        PaymentsController.prototype.getPendingPayments,
      ),
    ).toEqual([JwtAuthGuard]);
    expect(
      Reflect.getMetadata(
        GUARDS_METADATA,
        PaymentsController.prototype.getNearestUnpaidContribution,
      ),
    ).toEqual([JwtAuthGuard]);
  });
});
