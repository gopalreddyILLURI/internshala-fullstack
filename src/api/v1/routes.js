const { Router } = require("express");
const authRoutes = require("./auth/auth.routes");
const taskRoutes = require("./tasks/task.routes");

const router = Router();

router.use("/auth", authRoutes);
router.use("/tasks", taskRoutes);

module.exports = router;
