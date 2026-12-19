import { PipeTransform, BadRequestException } from '@nestjs/common';
import { ZodType, ZodError } from 'zod';

export class ZodValidationPipe implements PipeTransform {
  constructor(private readonly schema: ZodType) {}

  transform(value: unknown) {
    try {
      return this.schema.parse(value);
    } catch (error) {
      if (error instanceof ZodError) {
        const firstIssue = error.issues[0];
        const errorMessage = firstIssue
          ? firstIssue.path.length > 0
            ? `${firstIssue.path.join('.')}: ${firstIssue.message}`
            : firstIssue.message
          : 'Validation failed';

        throw new BadRequestException(errorMessage);
      }
      throw new BadRequestException('Validation failed');
    }
  }
}
