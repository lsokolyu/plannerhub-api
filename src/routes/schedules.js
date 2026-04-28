import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import * as scheduleController from "../controllers/scheduleController.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Schedules
 *   description: Daily schedule generation and management
 */

/**
 * @swagger
 * /api/schedules:
 *   post:
 *     summary: Generate and save a new daily schedule
 *     tags: [Schedules]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [date]
 *             properties:
 *               date:
 *                 type: string
 *                 example: "2025-05-02"
 *     responses:
 *       201:
 *         description: Schedule created with ordered tasks
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Schedule'
 *       400:
 *         description: Missing or invalid date format
 *       401:
 *         description: Not authenticated
 *       409:
 *         description: Schedule already exists for that date
 */
router.post("/", authenticate, scheduleController.createSchedule);

/**
 * @swagger
 * /api/schedules:
 *   get:
 *     summary: Get schedules (own for users, all for admins)
 *     tags: [Schedules]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           example: "2025-05-01"
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of schedules
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/ScheduleSummary'
 *                 total:
 *                   type: integer
 *       400:
 *         description: Invalid query parameters
 *       401:
 *         description: Not authenticated
 */
router.get("/", authenticate, scheduleController.getSchedules);

/**
 * @swagger
 * /api/schedules/{id}:
 *   get:
 *     summary: Get a single schedule with all items
 *     tags: [Schedules]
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
 *         description: Schedule with ordered items
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Schedule'
 *       400:
 *         description: ID not a positive integer
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Not the owner or admin
 *       404:
 *         description: Schedule not found
 */
router.get("/:id", authenticate, scheduleController.getScheduleById);

/**
 * @swagger
 * /api/schedules/{id}:
 *   put:
 *     summary: Manually reorder or reschedule items in an existing schedule
 *     tags: [Schedules]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [items]
 *             properties:
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required: [taskId, startTime, position]
 *                   properties:
 *                     taskId:
 *                       type: integer
 *                       example: 1
 *                     startTime:
 *                       type: string
 *                       example: "10:00"
 *                     position:
 *                       type: integer
 *                       example: 1
 *     responses:
 *       200:
 *         description: Schedule updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Schedule'
 *       400:
 *         description: Invalid item structure or taskId not in schedule
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Not the owner or admin
 *       404:
 *         description: Schedule not found
 */
router.put("/:id", authenticate, scheduleController.updateSchedule);

/**
 * @swagger
 * /api/schedules/{id}:
 *   delete:
 *     summary: Delete a schedule and its items
 *     tags: [Schedules]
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
 *         description: Schedule deleted
 *       400:
 *         description: ID not a positive integer
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Not the owner or admin
 *       404:
 *         description: Schedule not found
 */
router.delete("/:id", authenticate, scheduleController.deleteSchedule);

export default router;
