import "dotenv/config";
import express from "express";
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

import authRoutes from "./routes/auth.js";
import taskRoutes from "./routes/tasks.js";
import scheduleRoutes from "./routes/schedules.js";
import preferencesRoutes from "./routes/preferences.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();
app.use(express.json());

// ─── Swagger / OpenAPI ────────────────────────────────────────────────────────
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "PlannerHub API",
      version: "1.0.0",
      description:
        "Smart Task Scheduling REST API — ITIS 4166 Final Project. " +
        "**Seeded credentials:** `admin@plannerhub.com / Admin123!` · " +
        "`leo@plannerhub.com / User123!` · `maddy@plannerhub.com / User123!`",
    },
    servers: [{ url: process.env.API_BASE_URL || `http://localhost:${process.env.PORT || 3000}` }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        Task: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            userId: { type: "integer", example: 1 },
            title: { type: "string", example: "Study for ITIS exam" },
            description: { type: "string", example: "Review chapters 4-7" },
            priority: { type: "string", enum: ["low", "medium", "high"], example: "high" },
            status: { type: "string", enum: ["pending", "in_progress", "completed"], example: "pending" },
            dueDate: { type: "string", example: "2025-05-10T00:00:00.000Z" },
            estimatedMinutes: { type: "integer", example: 90 },
            createdAt: { type: "string", example: "2025-04-01T12:00:00.000Z" },
          },
        },
        ScheduleItem: {
          type: "object",
          properties: {
            id: { type: "integer" },
            scheduleId: { type: "integer" },
            taskId: { type: "integer" },
            startTime: { type: "string", example: "09:00" },
            duration: { type: "integer", example: 90 },
            position: { type: "integer", example: 1 },
          },
        },
        Schedule: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            userId: { type: "integer", example: 1 },
            date: { type: "string", example: "2025-05-01T00:00:00.000Z" },
            createdAt: { type: "string" },
            updatedAt: { type: "string" },
            items: { type: "array", items: { $ref: "#/components/schemas/ScheduleItem" } },
          },
        },
        ScheduleSummary: {
          type: "object",
          properties: {
            id: { type: "integer" },
            userId: { type: "integer" },
            date: { type: "string" },
            createdAt: { type: "string" },
            _count: { type: "object", properties: { items: { type: "integer" } } },
          },
        },
        UserPreferences: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            userId: { type: "integer", example: 1 },
            workStart: { type: "string", example: "09:00" },
            workEnd: { type: "string", example: "17:00" },
            peakEnergyPeriod: { type: "string", enum: ["morning", "afternoon", "evening"], example: "morning" },
            breakDuration: { type: "integer", example: 10 },
            createdAt: { type: "string" },
            updatedAt: { type: "string" },
          },
        },
      },
    },
  },
  apis: ["./src/routes/*.js"],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/schedules", scheduleRoutes);
app.use("/api/preferences", preferencesRoutes);

// Health check
app.get("/health", (req, res) => res.json({ status: "ok" }));

// 404 fallback
app.use((req, res) => res.status(404).json({ error: "Route not found" }));

// Global error handler
app.use(errorHandler);

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`PlannerHub API running on port ${PORT}`);
  console.log(`Swagger docs: http://localhost:${PORT}/api/docs`);
});
