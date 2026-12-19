import { z } from 'zod';

const optionalNonEmptyString = z
  .string()
  .trim()
  .optional()
  .transform((val) => (val && val.length > 0 ? val : undefined));

export const envSchema = z
  .object({
    NODE_ENV: z
      .enum(['development', 'test', 'production'])
      .default('development'),
    DATABASE_URL: z.string().url(),
    DIRECT_URL: z.string().url(),
    JWT_ACCESS_TOKEN: z.string().min(32),
    GOOGLE_GENERATIVE_AI_API_KEY: optionalNonEmptyString,
    FRONTEND_URL: z.string().url(),
    PORT: z.coerce.number().default(3001),
    TRUST_PROXY: z.coerce.number().int().min(0).max(5).default(0),
    REDIS_URL: z.string().min(1),
    AWS_ACCESS_KEY_ID: optionalNonEmptyString,
    AWS_SECRET_ACCESS_KEY: optionalNonEmptyString,
    AWS_REGION: optionalNonEmptyString,
    AWS_S3_BUCKET: optionalNonEmptyString,
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === 'production' && !env.GOOGLE_GENERATIVE_AI_API_KEY) {
      ctx.addIssue({
        code: 'custom',
        message: 'GOOGLE_GENERATIVE_AI_API_KEY is required in production',
        path: ['GOOGLE_GENERATIVE_AI_API_KEY'],
      });
    }
  });

export type Env = z.infer<typeof envSchema>;
