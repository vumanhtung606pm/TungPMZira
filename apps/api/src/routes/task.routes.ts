import express from "express";
import { getTasksController, getTaskByIdController,  createTaskController, updateTaskController, deleteTaskController } from "../controllers/task.controller.js";

const router = express.Router();

router.get("/tasks", getTasksController);
router.get("/tasks/:id", getTaskByIdController);
router.post("/tasks", createTaskController);
router.put("/tasks/:id", updateTaskController);
router.delete("/tasks/:id", deleteTaskController);

export default router;
