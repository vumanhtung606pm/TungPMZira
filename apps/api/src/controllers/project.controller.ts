import type { Request, Response } from "express";

import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  checkProjectOwner,
} from "../services/project.service.js";

export const getProjectsController = async (
  _req: Request,
  res: Response
) => {
  const projects = await getProjects();

  res.json(projects);
};

export const getProjectByIdController = async (
  req: Request,
  res: Response
) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    return res.status(400).json({
      message: "id must be a number",
    });
  }

  const project = await getProjectById(id);

  res.json(project);
};

export const createProjectController = async (
  req: Request,
  res: Response
) => {
  const { name, description } = req.body;

  if (!name) {
    return res.status(400).json({
      message: "name is required",
    });
  }

  if (typeof name !== "string" || name.trim() === "") {
    return res.status(400).json({
      message: "name must be a non-empty string",
    });
  }

  const userId = req.user!.userId;

  const project = await createProject(
    name.trim(),
    description,
    userId
  );

  res.status(201).json(project);
};

export const updateProjectController = async (
  req: Request,
  res: Response
) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    return res.status(400).json({
      message: "id must be a number",
    });
  }

  const userId = req.user!.userId;

  await checkProjectOwner(id, userId);

  const { name, description, ownerId } = req.body;

  if (!name || !ownerId) {
    return res.status(400).json({
      message: "name and ownerId are required",
    });
  }

  if (typeof name !== "string" || name.trim() === "") {
    return res.status(400).json({
      message: "name must be a non-empty string",
    });
  }

  if (typeof ownerId !== "number") {
    return res.status(400).json({
      message: "ownerId must be a number",
    });
  }

  const project = await updateProject(
    id,
    name.trim(),
    description,
    ownerId
  );

  res.json(project);
};

export const deleteProjectController = async (
  req: Request,
  res: Response
) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    return res.status(400).json({
      message: "id must be a number",
    });
  }

  const userId = req.user!.userId;

  await checkProjectOwner(id, userId);

  await deleteProject(id);

  res.json({
    message: "Project deleted successfully",
  });
};