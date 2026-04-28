import * as taskService from "../services/taskService.js";

export async function createTask(req, res, next) {
  try {
    const task = await taskService.createTask(req.body, req.user.userId);
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
}

export async function getTasks(req, res, next) {
  try {
    const result = await taskService.getTasks(req.query, req.user);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function getTaskById(req, res, next) {
  try {
    const task = await taskService.getTaskById(req.params.id, req.user);
    res.status(200).json(task);
  } catch (err) {
    next(err);
  }
}

export async function updateTask(req, res, next) {
  try {
    const task = await taskService.updateTask(req.params.id, req.body, req.user);
    res.status(200).json(task);
  } catch (err) {
    next(err);
  }
}

export async function deleteTask(req, res, next) {
  try {
    const task = await taskService.deleteTask(req.params.id, req.user);
    res.status(200).json(task);
  } catch (err) {
    next(err);
  }
}
