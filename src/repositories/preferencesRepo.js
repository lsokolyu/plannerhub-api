import prisma from "../prismaClient.js";

export async function createPreferences(data) {
  return prisma.userPreferences.create({ data });
}

export async function findPreferencesById(id) {
  return prisma.userPreferences.findUnique({ where: { id } });
}

export async function findPreferencesByUserId(userId) {
  return prisma.userPreferences.findUnique({ where: { userId } });
}

export async function findAllPreferences({ page = 1, limit = 20 } = {}) {
  const skip = (page - 1) * limit;
  const [data, total] = await Promise.all([
    prisma.userPreferences.findMany({ skip, take: limit, orderBy: { createdAt: "desc" } }),
    prisma.userPreferences.count(),
  ]);
  return { data, total };
}

export async function updatePreferences(id, data) {
  return prisma.userPreferences.update({ where: { id }, data });
}

export async function deletePreferences(id) {
  return prisma.userPreferences.delete({ where: { id } });
}
