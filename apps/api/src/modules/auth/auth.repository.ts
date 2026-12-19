import { PrismaService } from '@/database/prisma.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findUserByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        password: true,
        sessionVersion: true,
      },
    });
  }

  async incrementSessionVersion(
    userId: string,
    expectedSessionVersion: number,
  ) {
    return this.prisma.user.updateMany({
      where: { id: userId, sessionVersion: expectedSessionVersion },
      data: {
        sessionVersion: { increment: 1 },
      },
    });
  }
}
