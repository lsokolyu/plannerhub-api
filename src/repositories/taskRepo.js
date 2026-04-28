import prisma from "../prismaClient.js";

export async function createTask(data) {
  return prisma.task.create({ data });
}

export async function findTaskById(id) {
  return prisma.task.findUnique({ where: { id } });
}

export async function findTasks(where, { page = 1, limit = 20 } = {}) {
  const skip = (page - 1) * limit;
  const [data, total] = await Promise.all([
    prisma.task.findMany({ where, skip, take: limit, orderBy: { createdAt: "desc" } }),
    prisma.task.count({ where }),
  ]);
  return { data, total };
}

export async function updateTask(id, data) {
  return prisma.task.update({ where: { id }, data });
}

export async function deleteTask(id) {
  return prisma.task.delete({ where: { id } });
}

export async function findPendingTasksByUser(userId) {
  return prisma.task.findMany({
    where: { userId, status: { in: ["pending", "in_progress"] } },
    orderBy: [{ priority: "asc" }, { dueDate: "asc" }],
  });
}
