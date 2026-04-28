import { z } from "zod";
import * as preferencesRepo from "../repositories/preferencesRepo.js";
import { createError } from "../middleware/errorHandler.js";

const timeRegex = /^\d{2}:\d{2}$/;
const peakEnergyEnum = z.enum(["morning", "afternoon", "evening"]);

const createPrefsSchema = z.object({
  workStart: z.string().regex(timeRegex, "workStart must be HH:MM"),
  workEnd: z.string().regex(timeRegex, "workEnd must be HH:MM"),
  peakEnergyPeriod: peakEnergyEnum.optional(),
  breakDuration: z.number().int().positive().optional(),
});

const updatePrefsSchema = z.object({
  workStart: z.string().regex(timeRegex, "workStart must be HH:MM").optional(),
  workEnd: z.string().regex(timeRegex, "workEnd must be HH:MM").optional(),
  peakEnergyPeriod: peakEnergyEnum.optional(),
  breakDuration: z.number().int().positive().optional(),
});

function positiveIntId(id) {
  const n = parseInt(id, 10);
  if (!Number.isInteger(n) || n < 1) throw createError(400, "ID must be a positive integer");
  return n;
}

export async function createPreferences(body, userId) {
  const result = createPrefsSchema.safeParse(body);
  if (!result.success) throw createError(400, result.error.errors[0].message);

  const existing = await preferencesRepo.findPreferencesByUserId(userId);
  if (existing) throw createError(409, "Preferences already exist for this user");

  return preferencesRepo.createPreferences({ ...result.data, userId });
}

export async function getPreferences(requestingUser) {
  if (requestingUser.role === "admin") {
    return preferencesRepo.findAllPreferences();
  }
  const prefs = await preferencesRepo.findPreferencesByUserId(requestingUser.userId);
  return { data: prefs ? [prefs] : [], total: prefs ? 1 : 0 };
}

export async function getPreferencesById(rawId, requestingUser) {
  const id = positiveIntId(rawId);
  const prefs = await preferencesRepo.findPreferencesById(id);
  if (!prefs) throw createError(404, "Preferences not found");
  if (requestingUser.role !== "admin" && prefs.userId !== requestingUser.userId) {
    throw createError(403, "Forbidden");
  }
  return prefs;
}

export async function updatePreferences(rawId, body, requestingUser) {
  const id = positiveIntId(rawId);
  const prefs = await preferencesRepo.findPreferencesById(id);
  if (!prefs) throw createError(404, "Preferences not found");
  if (requestingUser.role !== "admin" && prefs.userId !== requestingUser.userId) {
    throw createError(403, "Forbidden");
  }

  const result = updatePrefsSchema.safeParse(body);
  if (!result.success) throw createError(400, result.error.errors[0].message);

  return preferencesRepo.updatePreferences(id, result.data);
}

export async function deletePreferences(rawId, requestingUser) {
  const id = positiveIntId(rawId);
  const prefs = await preferencesRepo.findPreferencesById(id);
  if (!prefs) throw createError(404, "Preferences not found");
  if (requestingUser.role !== "admin" && prefs.userId !== requestingUser.userId) {
    throw createError(403, "Forbidden");
  }
  return preferencesRepo.deletePreferences(id);
}
