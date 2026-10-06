import * as bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { getUserByEmail } from "./user.service.js";
import { AppError } from "../errors/app-error.js";

export const login = async (
  email: string,
  password: string
) => {
  const user = await getUserByEmail(email);

  const passwordValid = await bcrypt.compare(
    password,
    user.password_hash
  );

  if (!passwordValid) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = jwt.sign(
    {
      userId: user.id,
      email: user.email
    },
    process.env.JWT_SECRET!,
    {
      expiresIn: "1h"
    }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  };
};
