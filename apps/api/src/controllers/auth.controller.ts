import type { Request, Response } from "express";
import { login } from "../services/auth.service.js";

export const loginController = async (
  req: Request,
  res: Response
) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "email and password are required"
    });
  }

  const result = await login(email, password);

  res.json(result);
};