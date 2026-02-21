const { z } = require("zod");
const { TASK_STATUS } = require("../../../constants/task-status");

const statusValues = [TASK_STATUS.PENDING, TASK_STATUS.IN_PROGRESS, TASK_STATUS.COMPLETED];

const createTaskSchema = z.object({
  body: z.object({
    title: z.string().trim().min(1).max(200),
    description: z.string().trim().max(5000).optional().default(""),
    status: z.enum(statusValues).optional().default(TASK_STATUS.PENDING)
  }),
  params: z.object({}),
  query: z.object({})
});

const listTasksSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    status: z.enum(statusValues).optional()
  })
});

const taskIdSchema = z.object({
  body: z.object({}),
  params: z.object({
    id: z.string().uuid()
  }),
  query: z.object({})
});

const updateTaskSchema = z
  .object({
    body: z
      .object({
        title: z.string().trim().min(1).max(200).optional(),
        description: z.string().trim().max(5000).optional(),
        status: z.enum(statusValues).optional()
      })
      .refine((payload) => Object.keys(payload).length > 0, {
        message: "At least one field is required"
      }),
    params: z.object({
      id: z.string().uuid()
    }),
    query: z.object({})
  });

module.exports = {
  createTaskSchema,
  listTasksSchema,
  taskIdSchema,
  updateTaskSchema
};
