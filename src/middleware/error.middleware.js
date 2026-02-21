const { env } = require("../config/env");

const notFoundMiddleware = (req, res) => {
  return res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`
  });
};

const errorMiddleware = (err, _req, res, _next) => {
  const statusCode = err.statusCode || 500;

  const response = {
    success: false,
    message: err.message || "Internal server error"
  };

  if (err.details) {
    response.details = err.details;
  }

  if (env.nodeEnv !== "production" && err.stack) {
    response.stack = err.stack;
  }

  return res.status(statusCode).json(response);
};

module.exports = { notFoundMiddleware, errorMiddleware };
