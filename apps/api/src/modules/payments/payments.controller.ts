import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Query,
  UseGuards,
  Patch,
  ParseUUIDPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '@/commons/guards/jwt-auth.guard';
import { RateLimitGuard } from '@/commons/guards/rate-limit.guard';
import { RateLimitPolicy } from '@/commons/decorators/rate-limit.decorator';
import { CurrentUser } from '@/commons/decorators/current-user.decorator';
import { ZodValidationPipe } from '@/commons/pipes/zod-validation.pipe';
import { PaymentsSubmissionService } from './services/payments-submission.service';
import { PaymentsScheduleService } from './services/payments-schedule.service';
import { PaymentsPayoutService } from './services/payments-payout.service';
import {
  submitPaymentSchema,
  rejectPaymentSchema,
  disbursePayoutSchema,
  confirmPayoutReceiptSchema,
  type SubmitPaymentDTO,
  type RejectPaymentDTO,
  type DisbursePayoutDTO,
  type ConfirmPayoutReceiptDTO,
} from '@siklo/shared-schemas';

@Controller('payments')
export class PaymentsController {
  constructor(
    private readonly paymentsSubmissionService: PaymentsSubmissionService,
    private readonly paymentsScheduleService: PaymentsScheduleService,
    private readonly paymentsPayoutService: PaymentsPayoutService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, RateLimitGuard)
  @RateLimitPolicy('payment-write')
  async submitPayment(
    @Body(new ZodValidationPipe(submitPaymentSchema)) body: SubmitPaymentDTO,
    @CurrentUser('sub') userId: string,
  ) {
    return this.paymentsSubmissionService.submitPayment(body, userId);
  }

  @Patch(':paymentId/verification')
  @UseGuards(JwtAuthGuard, RateLimitGuard)
  @RateLimitPolicy('payment-write')
  async verifyPayment(
    @Param('paymentId', ParseUUIDPipe) paymentId: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.paymentsSubmissionService.verifyPayment(paymentId, userId);
  }

  @Patch(':paymentId/rejection')
  @UseGuards(JwtAuthGuard, RateLimitGuard)
  @RateLimitPolicy('payment-write')
  async rejectPayment(
    @Param('paymentId', ParseUUIDPipe) paymentId: string,
    @Body(new ZodValidationPipe(rejectPaymentSchema)) body: RejectPaymentDTO,
    @CurrentUser('sub') userId: string,
  ) {
    return this.paymentsSubmissionService.rejectPayment(
      paymentId,
      body,
      userId,
    );
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async getPendingPayments(
    @Query('groupId', new ParseUUIDPipe({ optional: true }))
    groupId: string | undefined,
    @CurrentUser('sub') userId: string,
  ) {
    return this.paymentsScheduleService.getPendingPayments(groupId, userId);
  }

  @Get('nearest-due')
  @UseGuards(JwtAuthGuard)
  async getNearestUnpaidContribution(@CurrentUser('sub') userId: string) {
    return this.paymentsScheduleService.getNearestUnpaidContribution(userId);
  }

  @Post('disbursements')
  @UseGuards(JwtAuthGuard, RateLimitGuard)
  @RateLimitPolicy('payment-write')
  async disbursePayout(
    @Body(new ZodValidationPipe(disbursePayoutSchema))
    body: DisbursePayoutDTO,
    @CurrentUser('sub') userId: string,
  ) {
    return this.paymentsPayoutService.disbursePayout(body, userId);
  }

  @Post('receipts')
  @UseGuards(JwtAuthGuard, RateLimitGuard)
  @RateLimitPolicy('payment-write')
  async confirmPayoutReceipt(
    @Body(new ZodValidationPipe(confirmPayoutReceiptSchema))
    body: ConfirmPayoutReceiptDTO,
    @CurrentUser('sub') userId: string,
  ) {
    return this.paymentsPayoutService.confirmPayoutReceipt(body, userId);
  }
}
