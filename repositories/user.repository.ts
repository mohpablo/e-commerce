import { UserRole } from "@/lib/generated/prisma/enums";
import { prisma } from "@/lib/prisma";

export const userRepository = {
  async countNewCustomers(startDate: Date, endDate: Date) {
    return prisma.user.count({
      where: {
        role: UserRole.USER,
        createdAt: {
          gte: startDate,
          lt: endDate,
        },
      },
    });
  },
};
