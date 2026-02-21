const { Router } = require("express");
const { requireAuth } = require("../../../middleware/auth.middleware");
const { validate } = require("../../../middleware/validate.middleware");
const {
  createTaskSchema,
  listTasksSchema,
  taskIdSchema,
  updateTaskSchema
} = require("./task.validation");
const {
  createTask,
  listTasks,
  getTaskById,
  updateTask,
  deleteTask
} = require("./task.controller");

const router = Router();

router.use(requireAuth);

router.post("/", validate(createTaskSchema), createTask);
router.get("/", validate(listTasksSchema), listTasks);
router.get("/:id", validate(taskIdSchema), getTaskById);
router.patch("/:id", validate(updateTaskSchema), updateTask);
router.delete("/:id", validate(taskIdSchema), deleteTask);

module.exports = router;
