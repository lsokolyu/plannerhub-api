import prisma from "../prismaClient.js";

const includeItems = {
  items: {
    include: { task: { select: { title: true, priority: true } } },
    orderBy: { position: "asc" },
  },
};

export async function createScheduleWithItems(scheduleData, items) {
  return prisma.schedule.create({
    data: {
      ...scheduleData,
      items: { create: items },
    },
    include: includeItems,
  });
}

export async function findScheduleById(id) {
  return prisma.schedule.findUnique({ where: { id }, include: includeItems });
}

export async function findSchedules(where, { page = 1, limit = 20 } = {}) {
  const skip = (page - 1) * limit;
  const [data, total] = await Promise.all([
    prisma.schedule.findMany({
      where,
      skip,
      take: limit,
      orderBy: { date: "desc" },
      include: { _count: { select: { items: true } } },
    }),
    prisma.schedule.count({ where }),
  ]);
  return { data, total };
}

export async function findScheduleByUserAndDate(userId, date) {
  return prisma.schedule.findUnique({ where: { userId_date: { userId, date } } });
}

export async function updateScheduleItems(scheduleId, items) {
  // Delete existing items and recreate
  await prisma.scheduleItem.deleteMany({ where: { scheduleId } });
  return prisma.schedule.update({
    where: { id: scheduleId },
    data: { items: { create: items } },
    include: includeItems,
  });
}

export async function deleteSchedule(id) {
  return prisma.schedule.delete({ where: { id } });
}
