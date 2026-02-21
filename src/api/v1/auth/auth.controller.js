const { asyncHandler } = require("../../../utils/asyncHandler");
const { getCurrentUser, loginUser, registerUser } = require("./auth.service");

const register = asyncHandler(async (req, res) => {
  const { user, token } = await registerUser(req.body);
  return res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: { user, token }
  });
});

const login = asyncHandler(async (req, res) => {
  const { user, token } = await loginUser(req.body);
  return res.status(200).json({
    success: true,
    message: "Login successful",
    data: { user, token }
  });
});

const me = asyncHandler(async (req, res) => {
  const user = await getCurrentUser(req.user.sub);
  return res.status(200).json({
    success: true,
    message: "Current user profile",
    data: { user }
  });
});

const adminOnly = asyncHandler(async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Admin access granted",
    data: {
      userId: req.user.sub,
      role: req.user.role
    }
  });
});

module.exports = { register, login, me, adminOnly };
