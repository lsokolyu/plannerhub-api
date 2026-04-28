import * as scheduleService from "../services/scheduleService.js";

export async function createSchedule(req, res, next) {
  try {
    const schedule = await scheduleService.createSchedule(req.body, req.user.userId);
    res.status(201).json(schedule);
  } catch (err) {
    next(err);
  }
}

export async function getSchedules(req, res, next) {
  try {
    const result = await scheduleService.getSchedules(req.query, req.user);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function getScheduleById(req, res, next) {
  try {
    const schedule = await scheduleService.getScheduleById(req.params.id, req.user);
    res.status(200).json(schedule);
  } catch (err) {
    next(err);
  }
}

export async function updateSchedule(req, res, next) {
  try {
    const schedule = await scheduleService.updateSchedule(req.params.id, req.body, req.user);
    res.status(200).json(schedule);
  } catch (err) {
    next(err);
  }
}

export async function deleteSchedule(req, res, next) {
  try {
    const schedule = await scheduleService.deleteSchedule(req.params.id, req.user);
    res.status(200).json(schedule);
  } catch (err) {
    next(err);
  }
}
