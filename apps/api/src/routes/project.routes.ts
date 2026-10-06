import express from "express";
import { getProjectsController, getProjectByIdController, createProjectController, updateProjectController, deleteProjectController } from "../controllers/project.controller.js";

const router = express.Router();

router.get("/projects", getProjectsController);
router.get("/projects/:id", getProjectByIdController);
router.post("/projects", createProjectController);
router.put("/projects/:id", updateProjectController);
router.delete("/projects/:id", deleteProjectController);

export default router;
