import { pool } from "../db/pool.js";
import { AppError } from "../errors/app-error.js";
import * as bcrypt from "bcrypt";

export const getUsers = async () => {
  const result = await pool.query(
    `
    SELECT
      u.id,
      u.name,
      u.email,
      u.created_at,
      COUNT(t.id)::int AS task_count
    FROM users u
    LEFT JOIN tasks t ON t.assignee_id = u.id
    GROUP BY u.id
    ORDER BY task_count DESC, u.name ASC, u.id ASC
    `
  );

  return result.rows;
};

export const getUserCount = async () => {
  const result = await pool.query(
    "SELECT COUNT(*)::int AS count FROM users"
  );

  return result.rows[0].count as number;
};

export const getUserTaskCounts = async () => {
  const result = await pool.query(
    `
    SELECT
      u.id,
      u.name,
      COUNT(t.id)::int AS task_count
    FROM users u
    LEFT JOIN tasks t ON t.assignee_id = u.id
    GROUP BY u.id, u.name
    ORDER BY task_count DESC, u.name ASC, u.id ASC
    LIMIT 5
    `
  );

  return result.rows;
};

export const getUserById = async (id: number) => {
  const result = await pool.query(
    `
    SELECT
      id,
      name,
      email,
      created_at
    FROM users
    WHERE id = $1
    `,
    [id]
  );

  if (result.rows.length === 0) {
    throw new AppError(404, "User not found");
  }

  return result.rows[0];
};


export const createUser = async (
  name: string,
  email: string,
  password: string
) => {
  const passwordHash = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `
    INSERT INTO users (name, email, password_hash)
    VALUES ($1, $2, $3)
    RETURNING id, name, email, created_at
    `,
    [name, email, passwordHash]
  );

  return result.rows[0];
};

export const updateUser = async (
  id: number,
  name: string,
  email: string
) => {
  const result = await pool.query(
    `
    UPDATE users
    SET
      name = $1,
      email = $2
    WHERE id = $3
    RETURNING id, name, email, created_at
    `,
    [name, email, id]
  );

  if (result.rows.length === 0) {
    throw new AppError(404, "User not found");
  }

  return result.rows[0];
};

export const deleteUser = async (id: number) => {
  const result = await pool.query(
    `
    DELETE FROM users
    WHERE id = $1
    RETURNING id
    `,
    [id]
  );

  if (result.rows.length === 0) {
    throw new AppError(404, "User not found");
  }

  return result.rows[0];
};

export const getUserByEmail = async (email: string) => {
  const result = await pool.query(
    `
    SELECT
      id,
      name,
      email,
      password_hash
    FROM users
    WHERE email = $1
    `,
    [email]
  );

  if (result.rows.length === 0) {
    throw new AppError(401, "Invalid email or password");
  }

  return result.rows[0];
};