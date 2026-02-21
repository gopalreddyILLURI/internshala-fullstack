const swaggerUi = require("swagger-ui-express");
const { openApiSpec } = require("../docs/openapi");

const setupSwagger = (app) => {
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openApiSpec));
  app.get("/api-docs.json", (_req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.send(openApiSpec);
  });
};

module.exports = { setupSwagger };
