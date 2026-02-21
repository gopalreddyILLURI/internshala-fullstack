const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Intershala Backend API",
    version: "1.0.0",
    description: "Authentication and Task management APIs with JWT auth and RBAC."
  },
  servers: [
    {
      url: "http://localhost:5000",
      description: "Local development server"
    }
  ],
  tags: [
    { name: "Auth", description: "Authentication APIs" },
    { name: "Tasks", description: "Task CRUD APIs" }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT"
      }
    },
    schemas: {
      ErrorResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string", example: "Validation failed" },
          details: { type: "object", nullable: true }
        }
      },
      User: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          name: { type: "string", example: "John Doe" },
          email: { type: "string", format: "email", example: "john@example.com" },
          role: { type: "string", enum: ["user", "admin"], example: "user" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      AuthResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          message: { type: "string", example: "Login successful" },
          data: {
            type: "object",
            properties: {
              user: { $ref: "#/components/schemas/User" },
              token: {
                type: "string",
                example:
                  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhYmMtMTIzIiwicm9sZSI6InVzZXIifQ.signature"
              }
            }
          }
        }
      },
      Task: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          title: { type: "string", example: "Prepare sprint report" },
          description: { type: "string", example: "Compile updates from all teams" },
          status: { type: "string", enum: ["pending", "in_progress", "completed"], example: "pending" },
          createdBy: { type: "string", format: "uuid" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      }
    }
  },
  paths: {
    "/health": {
      get: {
        tags: ["Auth"],
        summary: "Health check",
        responses: {
          200: {
            description: "Service is healthy"
          }
        }
      }
    },
    "/api/v1/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Register a new user",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "email", "password"],
                properties: {
                  name: { type: "string", example: "John Doe" },
                  email: { type: "string", format: "email", example: "john@example.com" },
                  password: { type: "string", example: "password123" }
                }
              }
            }
          }
        },
        responses: {
          201: {
            description: "User registered",
            content: { "application/json": { schema: { $ref: "#/components/schemas/AuthResponse" } } }
          },
          400: { description: "Validation error" },
          409: { description: "Email already exists" }
        }
      }
    },
    "/api/v1/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login with email and password",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", format: "email", example: "john@example.com" },
                  password: { type: "string", example: "password123" }
                }
              }
            }
          }
        },
        responses: {
          200: {
            description: "Login successful",
            content: { "application/json": { schema: { $ref: "#/components/schemas/AuthResponse" } } }
          },
          401: { description: "Invalid credentials" }
        }
      }
    },
    "/api/v1/auth/me": {
      get: {
        tags: ["Auth"],
        summary: "Get current authenticated user",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Current user returned",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Current user profile" },
                    data: {
                      type: "object",
                      properties: {
                        user: { $ref: "#/components/schemas/User" }
                      }
                    }
                  }
                }
              }
            }
          },
          401: { description: "Unauthorized" }
        }
      }
    },
    "/api/v1/auth/admin-only": {
      get: {
        tags: ["Auth"],
        summary: "Admin-only protected endpoint",
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: "Admin access granted" },
          401: { description: "Unauthorized" },
          403: { description: "Forbidden" }
        }
      }
    },
    "/api/v1/tasks": {
      post: {
        tags: ["Tasks"],
        summary: "Create a task",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["title"],
                properties: {
                  title: { type: "string", example: "Write API docs" },
                  description: { type: "string", example: "Document all endpoints in Swagger" },
                  status: {
                    type: "string",
                    enum: ["pending", "in_progress", "completed"],
                    example: "pending"
                  }
                }
              }
            }
          }
        },
        responses: {
          201: {
            description: "Task created",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Task created successfully" },
                    data: {
                      type: "object",
                      properties: {
                        task: { $ref: "#/components/schemas/Task" }
                      }
                    }
                  }
                }
              }
            }
          },
          400: { description: "Validation error" },
          401: { description: "Unauthorized" }
        }
      },
      get: {
        tags: ["Tasks"],
        summary: "List tasks visible to current user",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: "query",
            name: "status",
            schema: {
              type: "string",
              enum: ["pending", "in_progress", "completed"]
            },
            required: false
          }
        ],
        responses: {
          200: { description: "Tasks fetched successfully" },
          401: { description: "Unauthorized" }
        }
      }
    },
    "/api/v1/tasks/{id}": {
      get: {
        tags: ["Tasks"],
        summary: "Get task by id",
        security: [{ bearerAuth: [] }],
        parameters: [
          { in: "path", name: "id", required: true, schema: { type: "string", format: "uuid" } }
        ],
        responses: {
          200: { description: "Task fetched successfully" },
          401: { description: "Unauthorized" },
          403: { description: "Forbidden" },
          404: { description: "Task not found" }
        }
      },
      patch: {
        tags: ["Tasks"],
        summary: "Update task",
        security: [{ bearerAuth: [] }],
        parameters: [
          { in: "path", name: "id", required: true, schema: { type: "string", format: "uuid" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  title: { type: "string", example: "Updated title" },
                  description: { type: "string", example: "Updated description" },
                  status: {
                    type: "string",
                    enum: ["pending", "in_progress", "completed"],
                    example: "completed"
                  }
                }
              }
            }
          }
        },
        responses: {
          200: { description: "Task updated successfully" },
          400: { description: "Validation error" },
          401: { description: "Unauthorized" },
          403: { description: "Forbidden" },
          404: { description: "Task not found" }
        }
      },
      delete: {
        tags: ["Tasks"],
        summary: "Delete task",
        security: [{ bearerAuth: [] }],
        parameters: [
          { in: "path", name: "id", required: true, schema: { type: "string", format: "uuid" } }
        ],
        responses: {
          204: { description: "Task deleted successfully" },
          401: { description: "Unauthorized" },
          403: { description: "Forbidden" },
          404: { description: "Task not found" }
        }
      }
    }
  }
};

module.exports = { openApiSpec };
