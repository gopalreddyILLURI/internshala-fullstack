const { asyncHandler } = require("../../../utils/asyncHandler");
const {
  createUserTask,
  listVisibleTasks,
  getVisibleTaskById,
  updateVisibleTask,
  deleteVisibleTask
} = require("./task.service");

const createTask = asyncHandler(async (req, res) => {
  const task = await createUserTask(req.body, req.user);
  return res.status(201).json({
    success: true,
    message: "Task created successfully",
    data: { task }
  });
});

const listTasks = asyncHandler(async (req, res) => {
  const tasks = await listVisibleTasks(req.user, req.query.status);
  return res.status(200).json({
    success: true,
    message: "Tasks fetched successfully",
    data: { tasks }
  });
});

const getTaskById = asyncHandler(async (req, res) => {
  const task = await getVisibleTaskById(req.params.id, req.user);
  return res.status(200).json({
    success: true,
    message: "Task fetched successfully",
    data: { task }
  });
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await updateVisibleTask(req.params.id, req.body, req.user);
  return res.status(200).json({
    success: true,
    message: "Task updated successfully",
    data: { task }
  });
});

const deleteTask = asyncHandler(async (req, res) => {
  await deleteVisibleTask(req.params.id, req.user);
  return res.status(204).send();
});

module.exports = {
  createTask,
  listTasks,
  getTaskById,
  updateTask,
  deleteTask
};
