import { z } from "zod";
import * as taskRepo from "../repositories/taskRepo.js";
import { createError } from "../middleware/errorHandler.js";

const priorityEnum = z.enum(["low", "medium", "high"]);
const statusEnum = z.enum(["pending", "in_progress", "completed"]);

const createTaskSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  priority: priorityEnum.optional(),
  status: statusEnum.optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "dueDate must be YYYY-MM-DD").optional(),
  estimatedMinutes: z.number().int().positive("estimatedMinutes must be a positive integer").optional(),
});

const updateTaskSchema = createTaskSchema.partial().omit({ title: true }).extend({
  title: z.string().min(1, "Title cannot be empty").optional(),
});

const querySchema = z.object({
  status: statusEnum.optional(),
  priority: priorityEnum.optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
});

function positiveIntId(id) {
  const n = parseInt(id, 10);
  if (!Number.isInteger(n) || n < 1) throw createError(400, "ID must be a positive integer");
  return n;
}

export async function createTask(body, userId) {
  const result = createTaskSchema.safeParse(body);
  if (!result.success) throw createError(400, result.error.errors[0].message);

  const { dueDate, ...rest } = result.data;
  return taskRepo.createTask({
    ...rest,
    userId,
    ...(dueDate ? { dueDate: new Date(dueDate) } : {}),
  });
}

export async function getTasks(query, requestingUser) {
  const result = querySchema.safeParse(query);
  if (!result.success) throw createError(400, result.error.errors[0].message);

  const { status, priority, dueDate, page, limit } = result.data;
  const where = {};
  if (requestingUser.role !== "admin") where.userId = requestingUser.userId;
  if (status) where.status = status;
  if (priority) where.priority = priority;
  if (dueDate) where.dueDate = new Date(dueDate);

  return taskRepo.findTasks(where, { page, limit });
}

export async function getTaskById(rawId, requestingUser) {
  const id = positiveIntId(rawId);
  const task = await taskRepo.findTaskById(id);
  if (!task) throw createError(404, "Task not found");
  if (requestingUser.role !== "admin" && task.userId !== requestingUser.userId) {
    throw createError(403, "Forbidden");
  }
  return task;
}

export async function updateTask(rawId, body, requestingUser) {
  const id = positiveIntId(rawId);
  const task = await taskRepo.findTaskById(id);
  if (!task) throw createError(404, "Task not found");
  if (requestingUser.role !== "admin" && task.userId !== requestingUser.userId) {
    throw createError(403, "Forbidden");
  }

  const result = updateTaskSchema.safeParse(body);
  if (!result.success) throw createError(400, result.error.errors[0].message);

  const { dueDate, ...rest } = result.data;
  return taskRepo.updateTask(id, {
    ...rest,
    ...(dueDate ? { dueDate: new Date(dueDate) } : {}),
  });
}

export async function deleteTask(rawId, requestingUser) {
  const id = positiveIntId(rawId);
  const task = await taskRepo.findTaskById(id);
  if (!task) throw createError(404, "Task not found");
  if (requestingUser.role !== "admin" && task.userId !== requestingUser.userId) {
    throw createError(403, "Forbidden");
  }
  return taskRepo.deleteTask(id);
}
