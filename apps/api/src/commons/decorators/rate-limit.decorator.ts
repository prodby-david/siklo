import { SetMetadata } from '@nestjs/common';
import type { RateLimitPolicyName } from '@/infrastructure/rate-limit/rate-limit.service';

export const RATE_LIMIT_POLICY_KEY = 'rate_limit_policy';

export const RateLimitPolicy = (policy: RateLimitPolicyName) =>
  SetMetadata(RATE_LIMIT_POLICY_KEY, policy);
