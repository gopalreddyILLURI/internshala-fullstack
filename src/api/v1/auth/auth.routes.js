const { Router } = require("express");
const { register, login, me, adminOnly } = require("./auth.controller");
const { validate } = require("../../../middleware/validate.middleware");
const { requireAuth } = require("../../../middleware/auth.middleware");
const { requireRoles } = require("../../../middleware/rbac.middleware");
const { registerSchema, loginSchema } = require("./auth.validation");
const { ROLES } = require("../../../constants/roles");

const router = Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.get("/me", requireAuth, me);
router.get("/admin-only", requireAuth, requireRoles(ROLES.ADMIN), adminOnly);

module.exports = router;
