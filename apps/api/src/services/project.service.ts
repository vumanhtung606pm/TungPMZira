import { pool } from "../db/pool.js";
import { AppError } from "../errors/app-error.js";

export const getProjects = async () => {
  const result = await pool.query(
    `
    SELECT
      p.id,
      p.name,
      p.description,
      p.owner_id,
      p.created_at,
      COUNT(t.id)::int AS total_task_count,
      COUNT(t.id) FILTER (WHERE t.status = 'DONE')::int AS done_task_count,
      COUNT(t.id) FILTER (WHERE t.priority = 'LOW')::int AS low_priority_task_count,
      COUNT(t.id) FILTER (WHERE t.priority = 'MEDIUM')::int AS medium_priority_task_count,
      COUNT(t.id) FILTER (WHERE t.priority = 'HIGH')::int AS high_priority_task_count
    FROM projects p
    LEFT JOIN tasks t ON t.project_id = p.id
    GROUP BY p.id
    ORDER BY p.id
    `
  );

  return result.rows;
};

export const getProjectById = async (id: number) => {
  const result = await pool.query(
    `
    SELECT
      id,
      name,
      description,
      owner_id,
      created_at
    FROM projects
    WHERE id = $1
    `,
    [id]
  );

  if (result.rows.length === 0) {
    throw new AppError(404, "Project not found");
  }

  return result.rows[0];
};


export const createProject = async (
  name: string,
  description: string | null,  
  ownerId: number
) => {
  const result = await pool.query(
    `
    INSERT INTO projects (name, description, owner_id)
    VALUES ($1, $2, $3)
    RETURNING id, name, description, owner_id, created_at
    `,
    [name, description, ownerId]
  );

  return result.rows[0];
};

export const updateProject = async (
  id: number,
  name: string,
  description: string | null,
  ownerId: number
) => {
  const ownerResult = await pool.query(
    "SELECT id FROM users WHERE id = $1",
    [ownerId]
  );

  if (ownerResult.rows.length === 0) {
    throw new AppError(404, "Owner not found");
  }

  const result = await pool.query(
    `
    UPDATE projects
    SET
      name = $1,
      description = $2,
      owner_id = $3
    WHERE id = $4
    RETURNING
      id,
      name,
      description,
      owner_id,
      created_at
    `,
    [name, description, ownerId, id]
  );

  if (result.rows.length === 0) {
    throw new AppError(404, "Project not found");
  }

  return result.rows[0];
};

export const deleteProject = async (id: number) => {
  const projectResult = await pool.query(
    "SELECT id FROM projects WHERE id = $1",
    [id]
  );

  if (projectResult.rows.length === 0) {
    throw new AppError(404, "Project not found");
  }

  const taskResult = await pool.query(
    `
    SELECT id
    FROM tasks
    WHERE project_id = $1
      AND status <> 'DONE'
    LIMIT 1
    `,
    [id]
  );

  if (taskResult.rows.length > 0) {
    throw new AppError(
      409,
      "Cannot delete project because it has unfinished tasks"
    );
  }

  await pool.query(
    `
    DELETE FROM tasks
    WHERE project_id = $1
    `,
    [id]
  );

  const result = await pool.query(
    `
    DELETE FROM projects
    WHERE id = $1
    RETURNING id
    `,
    [id]
  );

  return result.rows[0];
};

export const checkProjectOwner = async (
  projectId: number,
  userId: number
) => {
  const result = await pool.query(
    `
    SELECT id
    FROM projects
    WHERE id = $1
      AND owner_id = $2
    `,
    [projectId, userId]
  );

  if (result.rows.length === 0) {
    throw new AppError(
      403,
      "You are not the owner of this project"
    );
  }
};
