const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const { body, validationResult } = require("express-validator");
require("dotenv").config();

const MockGptManager = require("./services/MockGptManager");
const GptManager = require("./services/GptManager");
const WorkflowManager = require("./services/WorkflowManager");
const ActionRouter = require("./services/ActionRouter");

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize services with real GptManager
const gptManager = new GptManager();
const workflowManager = new WorkflowManager();
const actionRouter = new ActionRouter(gptManager, workflowManager);

// Security middleware
app.use(helmet());
app.use(cors());

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
});
app.use(limiter);

// Logging
app.use(morgan("combined"));

// Body parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    services: {
      gpt: gptManager.isReady(),
      workflow: workflowManager.isReady(),
    },
  });
});

// Main GPT endpoint
app.post(
  "/gpt",
  [
    body("prompt").isString().notEmpty().withMessage("Prompt is required"),
    body("context")
      .optional()
      .isObject()
      .withMessage("Context must be an object"),
    body("actionKeys")
      .optional()
      .isArray()
      .withMessage("Action keys must be an array"),
  ],
  async (req, res) => {
    try {
      // Validate input
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: "Validation failed",
          details: errors.array(),
        });
      }

      const { prompt, context = {}, actionKeys = [] } = req.body;

      console.log(`Processing GPT request: ${prompt.substring(0, 100)}...`);

      // Process the request through the action router
      const result = await actionRouter.processRequest(
        prompt,
        context,
        actionKeys
      );

      res.json({
        success: true,
        result,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Error processing GPT request:", error);
      res.status(500).json({
        error: "Internal server error",
        message: error.message,
        timestamp: new Date().toISOString(),
      });
    }
  }
);

// Workflow management endpoints
app.get("/workflows", async (req, res) => {
  try {
    const workflows = await workflowManager.listWorkflows();
    res.json({ workflows });
  } catch (error) {
    console.error("Error listing workflows:", error);
    res.status(500).json({ error: "Failed to list workflows" });
  }
});

app.get("/workflows/:id", async (req, res) => {
  try {
    const workflow = await workflowManager.getWorkflow(req.params.id);
    if (!workflow) {
      return res.status(404).json({ error: "Workflow not found" });
    }
    res.json({ workflow });
  } catch (error) {
    console.error("Error getting workflow:", error);
    res.status(500).json({ error: "Failed to get workflow" });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error("Unhandled error:", error);
  res.status(500).json({
    error: "Internal server error",
    message:
      process.env.NODE_ENV === "development"
        ? error.message
        : "Something went wrong",
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 ComfyGPT Test Server running on port ${PORT}`);
  console.log(`📝 GPT endpoint: http://localhost:${PORT}/gpt`);
  console.log(`🔧 Health check: http://localhost:${PORT}/health`);
  console.log(`📁 Workflows: http://localhost:${PORT}/workflows`);
  console.log(`🧪 Using real GptManager`);
});

module.exports = app;
