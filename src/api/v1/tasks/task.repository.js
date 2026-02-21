const { pool } = require("../../../config/db");

const createTask = async ({ title, description, status, createdBy }) => {
  const query = `
    INSERT INTO tasks (title, description, status, created_by)
    VALUES ($1, $2, $3, $4)
    RETURNING id, title, description, status, created_by, created_at, updated_at
  `;
  const values = [title, description, status, createdBy];
  const { rows } = await pool.query(query, values);
  return rows[0];
};

const findTaskById = async (id) => {
  const query = `
    SELECT id, title, description, status, created_by, created_at, updated_at
    FROM tasks
    WHERE id = $1
    LIMIT 1
  `;
  const { rows } = await pool.query(query, [id]);
  return rows[0] || null;
};

const findAllTasks = async (status) => {
  const values = [];
  let filterSql = "";

  if (status) {
    values.push(status);
    filterSql = "WHERE status = $1";
  }

  const query = `
    SELECT id, title, description, status, created_by, created_at, updated_at
    FROM tasks
    ${filterSql}
    ORDER BY created_at DESC
  `;
  const { rows } = await pool.query(query, values);
  return rows;
};

const findTasksByUser = async (userId, status) => {
  const values = [userId];
  let filterSql = "WHERE created_by = $1";

  if (status) {
    values.push(status);
    filterSql += " AND status = $2";
  }

  const query = `
    SELECT id, title, description, status, created_by, created_at, updated_at
    FROM tasks
    ${filterSql}
    ORDER BY created_at DESC
  `;
  const { rows } = await pool.query(query, values);
  return rows;
};

const updateTaskById = async (id, { title, description, status }) => {
  const query = `
    UPDATE tasks
    SET title = $2,
        description = $3,
        status = $4
    WHERE id = $1
    RETURNING id, title, description, status, created_by, created_at, updated_at
  `;
  const values = [id, title, description, status];
  const { rows } = await pool.query(query, values);
  return rows[0] || null;
};

const deleteTaskById = async (id) => {
  const query = "DELETE FROM tasks WHERE id = $1";
  const result = await pool.query(query, [id]);
  return result.rowCount > 0;
};

module.exports = {
  createTask,
  findTaskById,
  findAllTasks,
  findTasksByUser,
  updateTaskById,
  deleteTaskById
};
