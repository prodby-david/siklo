import { BadRequestException } from '@nestjs/common';
import { z } from 'zod';
import { ZodValidationPipe } from './zod-validation.pipe';

describe('ZodValidationPipe', () => {
  it('formats root-level validation errors without a leading colon', () => {
    const schema = z
      .object({ a: z.string().optional() })
      .superRefine((_, ctx) => {
        ctx.addIssue({
          code: 'custom',
          message: 'Add at least one payment account number',
        });
      });
    const pipe = new ZodValidationPipe(schema);

    expect(() => pipe.transform({})).toThrow(
      new BadRequestException('Add at least one payment account number'),
    );
  });

  it('formats field-level validation errors with field path prefix', () => {
    const schema = z.object({
      email: z.string().email('Invalid email'),
    });
    const pipe = new ZodValidationPipe(schema);

    expect(() => pipe.transform({ email: 'bad' })).toThrow(
      new BadRequestException('email: Invalid email'),
    );
  });
});
