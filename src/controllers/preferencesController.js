import * as preferencesService from "../services/preferencesService.js";

export async function createPreferences(req, res, next) {
  try {
    const prefs = await preferencesService.createPreferences(req.body, req.user.userId);
    res.status(201).json(prefs);
  } catch (err) {
    next(err);
  }
}

export async function getPreferences(req, res, next) {
  try {
    const result = await preferencesService.getPreferences(req.user);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function getPreferencesById(req, res, next) {
  try {
    const prefs = await preferencesService.getPreferencesById(req.params.id, req.user);
    res.status(200).json(prefs);
  } catch (err) {
    next(err);
  }
}

export async function updatePreferences(req, res, next) {
  try {
    const prefs = await preferencesService.updatePreferences(req.params.id, req.body, req.user);
    res.status(200).json(prefs);
  } catch (err) {
    next(err);
  }
}

export async function deletePreferences(req, res, next) {
  try {
    const prefs = await preferencesService.deletePreferences(req.params.id, req.user);
    res.status(200).json(prefs);
  } catch (err) {
    next(err);
  }
}
