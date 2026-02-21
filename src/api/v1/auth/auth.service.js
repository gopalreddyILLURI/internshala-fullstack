const { ApiError } = require("../../../utils/ApiError");
const { signAccessToken } = require("../../../utils/jwt");
const { hashPassword, comparePassword } = require("../../../utils/password");
const { createUser, findUserByEmail, findUserById } = require("./auth.repository");

const sanitizeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.created_at,
  updatedAt: user.updated_at
});

const registerUser = async ({ name, email, password }) => {
  const existingUser = await findUserByEmail(email);
  if (existingUser) {
    throw new ApiError(409, "Email is already registered");
  }

  const passwordHash = await hashPassword(password);
  let user;
  try {
    user = await createUser({ name, email, passwordHash });
  } catch (error) {
    if (error.code === "23505") {
      throw new ApiError(409, "Email is already registered");
    }
    throw error;
  }

  const token = signAccessToken({
    sub: user.id,
    role: user.role,
    email: user.email
  });

  return { user: sanitizeUser(user), token };
};

const loginUser = async ({ email, password }) => {
  const user = await findUserByEmail(email);
  if (!user) {
    throw new ApiError(401, "Invalid credentials");
  }

  const passwordMatches = await comparePassword(password, user.password_hash);
  if (!passwordMatches) {
    throw new ApiError(401, "Invalid credentials");
  }

  const token = signAccessToken({
    sub: user.id,
    role: user.role,
    email: user.email
  });

  return { user: sanitizeUser(user), token };
};

const getCurrentUser = async (userId) => {
  const user = await findUserById(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  return sanitizeUser(user);
};

module.exports = { registerUser, loginUser, getCurrentUser };
