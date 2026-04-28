import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import * as preferencesController from "../controllers/preferencesController.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Preferences
 *   description: User scheduling preferences
 */

/**
 * @swagger
 * /api/preferences:
 *   post:
 *     summary: Create preferences for the authenticated user (one-time setup)
 *     tags: [Preferences]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [workStart, workEnd]
 *             properties:
 *               workStart:
 *                 type: string
 *                 example: "09:00"
 *               workEnd:
 *                 type: string
 *                 example: "17:00"
 *               peakEnergyPeriod:
 *                 type: string
 *                 enum: [morning, afternoon, evening]
 *                 example: morning
 *               breakDuration:
 *                 type: integer
 *                 example: 10
 *     responses:
 *       201:
 *         description: Preferences created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserPreferences'
 *       400:
 *         description: Missing workStart/workEnd or invalid time format
 *       401:
 *         description: Not authenticated
 *       409:
 *         description: Preferences already exist for this user
 */
router.post("/", authenticate, preferencesController.createPreferences);

/**
 * @swagger
 * /api/preferences:
 *   get:
 *     summary: Get preferences (own for users, all for admins)
 *     tags: [Preferences]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Preferences records
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/UserPreferences'
 *                 total:
 *                   type: integer
 *       401:
 *         description: Not authenticated
 */
router.get("/", authenticate, preferencesController.getPreferences);

/**
 * @swagger
 * /api/preferences/{id}:
 *   get:
 *     summary: Get a single preferences record by ID
 *     tags: [Preferences]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Preferences record
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserPreferences'
 *       400:
 *         description: ID not a positive integer
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Not the owner or admin
 *       404:
 *         description: Preferences not found
 */
router.get("/:id", authenticate, preferencesController.getPreferencesById);

/**
 * @swagger
 * /api/preferences/{id}:
 *   put:
 *     summary: Update preferences (partial update)
 *     tags: [Preferences]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               workStart:
 *                 type: string
 *                 example: "08:00"
 *               workEnd:
 *                 type: string
 *                 example: "16:00"
 *               peakEnergyPeriod:
 *                 type: string
 *                 enum: [morning, afternoon, evening]
 *               breakDuration:
 *                 type: integer
 *                 example: 15
 *     responses:
 *       200:
 *         description: Preferences updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserPreferences'
 *       400:
 *         description: Invalid time format or enum value
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Not the owner or admin
 *       404:
 *         description: Preferences not found
 */
router.put("/:id", authenticate, preferencesController.updatePreferences);

/**
 * @swagger
 * /api/preferences/{id}:
 *   delete:
 *     summary: Delete preferences record
 *     tags: [Preferences]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Preferences deleted
 *       400:
 *         description: ID not a positive integer
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Not the owner or admin
 *       404:
 *         description: Preferences not found
 */
router.delete("/:id", authenticate, preferencesController.deletePreferences);

export default router;
