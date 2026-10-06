import type { Request, Response } from "express";
import { getTasks,  getTaskById, createTask, updateTask, deleteTask } from "../services/task.service.js";

export const getTasksController = async (
  req: Request,
  res: Response
) => {
  const projectIdParam = req.query.projectId;

  if (projectIdParam === undefined) {
    const tasks = await getTasks();
    return res.json(tasks);
  }

  const projectId = Number(projectIdParam);

  if (Number.isNaN(projectId)) {
    return res.status(400).json({
      message: "projectId must be a number",
    });
  }

  const tasks = await getTasks(projectId);

  res.json(tasks);
};

export const getTaskByIdController = async (
  req: Request,
  res: Response
) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    return res.status(400).json({
      message: "id must be a number"
    });
  }

  const task = await getTaskById(id);

  res.json(task);
};

export const createTaskController = async (
  req: Request,
  res: Response
) => {
  const {
    projectId,
    title,
    description,
    status,
    priority,
    assigneeId
  } = req.body;

  if (!projectId || !title) {
  return res.status(400).json({
    message: "projectId and title are required"
  });
}

if (typeof projectId !== "number") {
  return res.status(400).json({
    message: "projectId must be a number"
  });
}

if (typeof title !== "string" || title.trim() === "") {
  return res.status(400).json({
    message: "title must be a non-empty string"
  });
}

  const task = await createTask(
    projectId,
    title,
    description,
    status || "TODO",
    priority || "MEDIUM",
    assigneeId ?? null
  );

  res.status(201).json(task);
};

export const updateTaskController = async (
  req: Request,
  res: Response
) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    return res.status(400).json({
      message: "id must be a number"
    });
  }

  const {
    projectId,
    title,
    description,
    status,
    priority,
    assigneeId
  } = req.body;

  if (!projectId || !title) {
    return res.status(400).json({
      message: "projectId and title are required"
    });
  }

  if (typeof projectId !== "number") {
    return res.status(400).json({
      message: "projectId must be a number"
    });
  }

  if (typeof title !== "string" || title.trim() === "") {
    return res.status(400).json({
      message: "title must be a non-empty string"
    });
  }

  const task = await updateTask(
    id,
    projectId,
    title,
    description,
    status || "TODO",
    priority || "MEDIUM",
    assigneeId ?? null
  );

  res.json(task);
};

export const deleteTaskController = async (
  req: Request,
  res: Response
) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    return res.status(400).json({
      message: "id must be a number"
    });
  }

  await deleteTask(id);

  res.json({
    message: "Task deleted successfully"
  });
};
