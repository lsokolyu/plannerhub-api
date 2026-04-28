import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Clear existing data in correct order
  await prisma.scheduleItem.deleteMany();
  await prisma.schedule.deleteMany();
  await prisma.userPreferences.deleteMany();
  await prisma.task.deleteMany();
  await prisma.user.deleteMany();

  const adminHash = await bcrypt.hash("Admin123!", 10);
  const userHash = await bcrypt.hash("User123!", 10);

  const admin = await prisma.user.create({
    data: {
      username: "admin",
      email: "admin@plannerhub.com",
      passwordHash: adminHash,
      role: "admin",
    },
  });

  const user1 = await prisma.user.create({
    data: {
      username: "leo",
      email: "leo@plannerhub.com",
      passwordHash: userHash,
      role: "user",
    },
  });

  const user2 = await prisma.user.create({
    data: {
      username: "maddy",
      email: "maddy@plannerhub.com",
      passwordHash: userHash,
      role: "user",
    },
  });

  // Preferences for user1
  await prisma.userPreferences.create({
    data: {
      userId: user1.id,
      workStart: "09:00",
      workEnd: "17:00",
      peakEnergyPeriod: "morning",
      breakDuration: 10,
    },
  });

  // Preferences for user2
  await prisma.userPreferences.create({
    data: {
      userId: user2.id,
      workStart: "10:00",
      workEnd: "18:00",
      peakEnergyPeriod: "afternoon",
      breakDuration: 15,
    },
  });

  // Tasks for user1
  const task1 = await prisma.task.create({
    data: {
      userId: user1.id,
      title: "Study for ITIS exam",
      description: "Review chapters 4-7",
      priority: "high",
      status: "pending",
      dueDate: new Date("2025-05-10"),
      estimatedMinutes: 90,
    },
  });

  const task2 = await prisma.task.create({
    data: {
      userId: user1.id,
      title: "Finish API project",
      description: "Implement all CRUD endpoints",
      priority: "high",
      status: "in_progress",
      dueDate: new Date("2025-05-01"),
      estimatedMinutes: 120,
    },
  });

  const task3 = await prisma.task.create({
    data: {
      userId: user1.id,
      title: "Read chapter 8",
      priority: "medium",
      status: "pending",
      estimatedMinutes: 45,
    },
  });

  const task4 = await prisma.task.create({
    data: {
      userId: user1.id,
      title: "Email professor",
      priority: "low",
      status: "pending",
      estimatedMinutes: 15,
    },
  });

  // Tasks for user2
  await prisma.task.create({
    data: {
      userId: user2.id,
      title: "Plan team meeting",
      priority: "medium",
      status: "pending",
      estimatedMinutes: 30,
    },
  });

  // Tasks for admin
  await prisma.task.create({
    data: {
      userId: admin.id,
      title: "Review platform logs",
      priority: "high",
      status: "pending",
      estimatedMinutes: 60,
    },
  });

  // Schedule for user1
  const schedule = await prisma.schedule.create({
    data: {
      userId: user1.id,
      date: new Date("2025-05-01"),
    },
  });

  await prisma.scheduleItem.createMany({
    data: [
      {
        scheduleId: schedule.id,
        taskId: task2.id,
        startTime: "09:00",
        duration: 120,
        position: 1,
      },
      {
        scheduleId: schedule.id,
        taskId: task1.id,
        startTime: "11:10",
        duration: 90,
        position: 2,
      },
      {
        scheduleId: schedule.id,
        taskId: task3.id,
        startTime: "13:00",
        duration: 45,
        position: 3,
      },
      {
        scheduleId: schedule.id,
        taskId: task4.id,
        startTime: "13:55",
        duration: 15,
        position: 4,
      },
    ],
  });

  console.log("Seed complete!");
  console.log("Seeded users:");
  console.log("  admin@plannerhub.com / Admin123! (role: admin)");
  console.log("  leo@plannerhub.com   / User123!  (role: user)");
  console.log("  maddy@plannerhub.com / User123!  (role: user)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
