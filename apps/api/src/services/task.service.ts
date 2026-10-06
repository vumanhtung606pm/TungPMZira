import { AppError } from "../errors/app-error.js";
import { pool } from "../db/pool.js";

export const getTasks = async (projectId?: number) => {
  if (projectId !== undefined) {
    const result = await pool.query(
      `
      SELECT
        id,
        project_id,
        title,
        description,
        status,
        priority,
        assignee_id,
        created_at,
        updated_at
      FROM tasks
      WHERE project_id = $1
      ORDER BY id
      `,
      [projectId]
    );

    return result.rows;
  }

  const result = await pool.query(
    `
    SELECT
      id,
      project_id,
      title,
      description,
      status,
      priority,
      assignee_id,
      created_at,
      updated_at
    FROM tasks
    ORDER BY id
    `
  );

  return result.rows;
};

export const createTask = async (
  projectId: number,
  title: string,
  description: string,
  status: string,
  priority: string,
  assigneeId: number | null
) => {
  const projectResult = await pool.query(
    "SELECT id FROM projects WHERE id = $1",
    [projectId]
  );

  if (projectResult.rows.length === 0) {
    throw new AppError(404, "Project not found");
  }

  if (assigneeId !== null) {
  const assigneeResult = await pool.query(
    "SELECT id FROM users WHERE id = $1",
    [assigneeId]
  );

  if (assigneeResult.rows.length === 0) {
    throw new AppError(404, "Assignee not found");
  }
}

  const result = await pool.query(
    `
    INSERT INTO tasks (
      project_id,
      title,
      description,
      status,
      priority,
      assignee_id
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING
      id,
      project_id,
      title,
      description,
      status,
      priority,
      assignee_id,
      created_at,
      updated_at
    `,
    [
      projectId,
      title,
      description,
      status,
      priority,
      assigneeId
    ]
  );

  return result.rows[0];
};

export const updateTask = async (
  id: number,
  projectId: number,
  title: string,
  description: string,
  status: string,
  priority: string,
  assigneeId: number | null
) => {
  const projectResult = await pool.query(
    "SELECT id FROM projects WHERE id = $1",
    [projectId]
  );

  if (projectResult.rows.length === 0) {
    throw new AppError(404, "Project not found");
  }

  if (assigneeId !== null) {
    const assigneeResult = await pool.query(
      "SELECT id FROM users WHERE id = $1",
      [assigneeId]
    );

    if (assigneeResult.rows.length === 0) {
      throw new AppError(404, "Assignee not found");
    }
  }

  const result = await pool.query(
    `
    UPDATE tasks
    SET
      project_id = $1,
      title = $2,
      description = $3,
      status = $4,
      priority = $5,
      assignee_id = $6,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $7
    RETURNING
      id,
      project_id,
      title,
      description,
      status,
      priority,
      assignee_id,
      created_at,
      updated_at
    `,
    [
      projectId,
      title,
      description,
      status,
      priority,
      assigneeId,
      id
    ]
  );

  if (result.rows.length === 0) {
    throw new AppError(404, "Task not found");
  }

  return result.rows[0];
};

export const getTaskById = async (id: number) => {
  const result = await pool.query(
    `
    SELECT
      id,
      project_id,
      title,
      description,
      status,
      priority,
      assignee_id,
      created_at,
      updated_at
    FROM tasks
    WHERE id = $1
    `,
    [id]
  );

  if (result.rows.length === 0) {
    throw new AppError(404, "Task not found");
  }

  return result.rows[0];
};

export const deleteTask = async (id: number) => {
  const result = await pool.query(
    `
    DELETE FROM tasks
    WHERE id = $1
    RETURNING id
    `,
    [id]
  );

  if (result.rows.length === 0) {
    throw new AppError(404, "Task not found");
  }

  return result.rows[0];
};
