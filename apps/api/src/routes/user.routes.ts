import express from "express";
import { getUsersController, getUserCountController, getUserTaskCountsController, getUserByIdController, createUserController, updateUserController, deleteUserController } from "../controllers/user.controller.js";

const router = express.Router();

router.get("/users", getUsersController);
router.get("/users/count", getUserCountController);
router.get("/users/task-counts", getUserTaskCountsController);
router.get("/users/:id", getUserByIdController);
router.post("/users", createUserController);
router.put("/users/:id", updateUserController);
router.delete("/users/:id", deleteUserController);


export default router;
