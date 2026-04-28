import { z } from "zod";
import * as scheduleRepo from "../repositories/scheduleRepo.js";
import * as taskRepo from "../repositories/taskRepo.js";
import * as preferencesRepo from "../repositories/preferencesRepo.js";
import { createError } from "../middleware/errorHandler.js";

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "date must be YYYY-MM-DD");

const querySchema = z.object({
  date: dateSchema.optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
});

const updateItemsSchema = z.object({
  items: z.array(
    z.object({
      taskId: z.number().int().positive(),
      startTime: z.string().regex(/^\d{2}:\d{2}$/, "startTime must be HH:MM"),
      position: z.number().int().positive(),
    })
  ).min(1, "items array cannot be empty"),
});

function positiveIntId(id) {
  const n = parseInt(id, 10);
  if (!Number.isInteger(n) || n < 1) throw createError(400, "ID must be a positive integer");
  return n;
}

// Parse "HH:MM" into total minutes from midnight
function timeToMinutes(t) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

// Format total minutes back to "HH:MM"
function minutesToTime(mins) {
  const h = Math.floor(mins / 60).toString().padStart(2, "0");
  const m = (mins % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

// Priority order for scheduling: high first
const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

function buildScheduleItems(tasks, prefs) {
  const workStart = prefs ? timeToMinutes(prefs.workStart) : timeToMinutes("09:00");
  const workEnd = prefs ? timeToMinutes(prefs.workEnd) : timeToMinutes("17:00");
  const breakDuration = prefs ? prefs.breakDuration : 10;
  const peakPeriod = prefs ? prefs.peakEnergyPeriod : "morning";

  // Sort tasks: during peak period place high-priority first; otherwise medium then low
  const sorted = [...tasks].sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);

  // Reorder: if peak is afternoon/evening, push high-priority tasks toward that window
  // Simple heuristic: if peak is "afternoon" or "evening", reverse so high-priority goes later
  if (peakPeriod === "afternoon" || peakPeriod === "evening") {
    sorted.reverse();
  }

  const items = [];
  let cursor = workStart;

  for (let i = 0; i < sorted.length; i++) {
    const task = sorted[i];
    const duration = task.estimatedMinutes || 30;
    if (cursor + duration > workEnd) break; // No more room today

    items.push({
      taskId: task.id,
      startTime: minutesToTime(cursor),
      duration,
      position: i + 1,
    });

    cursor += duration + breakDuration;
  }

  return items;
}

export async function createSchedule(body, userId) {
  const result = dateSchema.safeParse(body.date);
  if (!result.success) throw createError(400, result.error.errors[0].message);

  const date = new Date(result.data);

  const existing = await scheduleRepo.findScheduleByUserAndDate(userId, date);
  if (existing) throw createError(409, "A schedule already exists for that date");

  const [tasks, prefs] = await Promise.all([
    taskRepo.findPendingTasksByUser(userId),
    preferencesRepo.findPreferencesByUserId(userId),
  ]);

  const items = buildScheduleItems(tasks, prefs);

  return scheduleRepo.createScheduleWithItems({ userId, date }, items);
}

export async function getSchedules(query, requestingUser) {
  const result = querySchema.safeParse(query);
  if (!result.success) throw createError(400, result.error.errors[0].message);

  const { date, page, limit } = result.data;
  const where = {};
  if (requestingUser.role !== "admin") where.userId = requestingUser.userId;
  if (date) where.date = new Date(date);

  return scheduleRepo.findSchedules(where, { page, limit });
}

export async function getScheduleById(rawId, requestingUser) {
  const id = positiveIntId(rawId);
  const schedule = await scheduleRepo.findScheduleById(id);
  if (!schedule) throw createError(404, "Schedule not found");
  if (requestingUser.role !== "admin" && schedule.userId !== requestingUser.userId) {
    throw createError(403, "Forbidden");
  }
  return schedule;
}

export async function updateSchedule(rawId, body, requestingUser) {
  const id = positiveIntId(rawId);
  const schedule = await scheduleRepo.findScheduleById(id);
  if (!schedule) throw createError(404, "Schedule not found");
  if (requestingUser.role !== "admin" && schedule.userId !== requestingUser.userId) {
    throw createError(403, "Forbidden");
  }

  const result = updateItemsSchema.safeParse(body);
  if (!result.success) throw createError(400, result.error.errors[0].message);

  // Validate all taskIds exist in this schedule
  const existingTaskIds = new Set(schedule.items.map((i) => i.taskId));
  for (const item of result.data.items) {
    if (!existingTaskIds.has(item.taskId)) {
      throw createError(400, `taskId ${item.taskId} is not in this schedule`);
    }
  }

  return scheduleRepo.updateScheduleItems(id, result.data.items);
}

export async function deleteSchedule(rawId, requestingUser) {
  const id = positiveIntId(rawId);
  const schedule = await scheduleRepo.findScheduleById(id);
  if (!schedule) throw createError(404, "Schedule not found");
  if (requestingUser.role !== "admin" && schedule.userId !== requestingUser.userId) {
    throw createError(403, "Forbidden");
  }
  return scheduleRepo.deleteSchedule(id);
}
