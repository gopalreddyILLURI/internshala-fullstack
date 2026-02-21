const { ROLES } = require("../../../constants/roles");
const { ApiError } = require("../../../utils/ApiError");
const {
  createTask,
  findTaskById,
  findAllTasks,
  findTasksByUser,
  updateTaskById,
  deleteTaskById
} = require("./task.repository");

const sanitizeTask = (task) => ({
  id: task.id,
  title: task.title,
  description: task.description,
  status: task.status,
  createdBy: task.created_by,
  createdAt: task.created_at,
  updatedAt: task.updated_at
});

const assertCanAccessTask = (user, task) => {
  const isAdmin = user.role === ROLES.ADMIN;
  const isOwner = task.created_by === user.sub;

  if (!isAdmin && !isOwner) {
    throw new ApiError(403, "Forbidden: you can only access your own tasks");
  }
};

const createUserTask = async (payload, user) => {
  const task = await createTask({
    title: payload.title,
    description: payload.description,
    status: payload.status,
    createdBy: user.sub
  });
  return sanitizeTask(task);
};

const listVisibleTasks = async (user, status) => {
  const tasks =
    user.role === ROLES.ADMIN ? await findAllTasks(status) : await findTasksByUser(user.sub, status);

  return tasks.map(sanitizeTask);
};

const getVisibleTaskById = async (id, user) => {
  const task = await findTaskById(id);
  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  assertCanAccessTask(user, task);
  return sanitizeTask(task);
};

const updateVisibleTask = async (id, payload, user) => {
  const existing = await findTaskById(id);
  if (!existing) {
    throw new ApiError(404, "Task not found");
  }

  assertCanAccessTask(user, existing);

  const updated = await updateTaskById(id, {
    title: payload.title ?? existing.title,
    description: payload.description ?? existing.description,
    status: payload.status ?? existing.status
  });

  return sanitizeTask(updated);
};

const deleteVisibleTask = async (id, user) => {
  const existing = await findTaskById(id);
  if (!existing) {
    throw new ApiError(404, "Task not found");
  }

  assertCanAccessTask(user, existing);
  await deleteTaskById(id);
};

module.exports = {
  createUserTask,
  listVisibleTasks,
  getVisibleTaskById,
  updateVisibleTask,
  deleteVisibleTask
};
