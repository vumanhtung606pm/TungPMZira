import type { Request, Response } from "express";
import { getUsers, getUserCount, getUserTaskCounts, getUserById, createUser, updateUser, deleteUser } from "../services/user.service.js";
import { AppError } from "../errors/app-error.js";

export const getUsersController = async (
  _req: Request,
  res: Response
) => {
  const users = await getUsers();

  res.json(users);
};

export const getUserCountController = async (
  _req: Request,
  res: Response
) => {
  const count = await getUserCount();

  res.json({ count });
};

export const getUserTaskCountsController = async (
  _req: Request,
  res: Response
) => {
  const taskCounts = await getUserTaskCounts();

  res.json(taskCounts);
};

export const getUserByIdController = async (
  req: Request,
  res: Response
) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    return res.status(400).json({
      message: "id must be a number"
    });
  }

  const user = await getUserById(id);

  res.json(user);
};

export const createUserController = async (
  req: Request,
  res: Response
) => {
  const { name, email, password } = req.body;

if (!name || !email || !password) {
  return res.status(400).json({
    message: "name, email and password are required"
  });
}

  try {
  const user = await createUser(name, email, password);

  res.status(201).json(user);
} catch (error: any) {
  console.error(error);

   if (error.code === "23505") {
    throw new AppError(409, "Email already exists");
  }
  res.status(500).json({
    message: "Failed to create user"
  });
}
}

export const updateUserController = async (
  req: Request,
  res: Response
) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    return res.status(400).json({
      message: "id must be a number"
    });
  }

  const { name, email } = req.body;

  if (!name || !email) {
    return res.status(400).json({
      message: "name and email are required"
    });
  }

  if (typeof name !== "string" || name.trim() === "") {
    return res.status(400).json({
      message: "name must be a non-empty string"
    });
  }

  if (typeof email !== "string" || email.trim() === "") {
    return res.status(400).json({
      message: "email must be a non-empty string"
    });
  }

  const user = await updateUser(id, name, email);

  res.json(user);
};


export const deleteUserController = async (
  req: Request,
  res: Response
) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    return res.status(400).json({
      message: "id must be a number"
    });
  }

  await deleteUser(id);

  res.json({
    message: "User deleted successfully"
  });
};
