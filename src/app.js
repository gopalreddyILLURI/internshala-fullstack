const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const v1Routes = require("./api/v1/routes");
const { notFoundMiddleware, errorMiddleware } = require("./middleware/error.middleware");
const { setupSwagger } = require("./config/swagger");

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/health", (_req, res) => {
  return res.status(200).json({ success: true, message: "OK" });
});

setupSwagger(app);

app.use("/api/v1", v1Routes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

module.exports = app;
