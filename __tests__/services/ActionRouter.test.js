const ActionRouter = require("../../services/ActionRouter");
const MockGptManager = require("../../services/MockGptManager");
const WorkflowManager = require("../../services/WorkflowManager");
const fs = require("fs-extra");

describe("ActionRouter", () => {
  let actionRouter;
  let mockGptManager;
  let workflowManager;
  let testWorkflowsDir;
  let testBackupDir;

  beforeEach(async () => {
    // Create unique test directories for each test
    const testId = Date.now() + Math.random().toString(36).substr(2, 9);
    testWorkflowsDir = `/tmp/test-workflows-${testId}`;
    testBackupDir = `/tmp/test-backups-${testId}`;

    // Clean up test directories
    await fs.remove(testWorkflowsDir);
    await fs.remove(testBackupDir);

    // Create fresh directories
    await fs.ensureDir(testWorkflowsDir);
    await fs.ensureDir(testBackupDir);

    // Set test environment
    process.env.COMFYUI_WORKFLOWS_DIR = testWorkflowsDir;
    process.env.COMFYUI_BACKUP_DIR = testBackupDir;

    // Initialize services
    mockGptManager = new MockGptManager();
    mockGptManager.reset(); // Reset state for clean tests
    workflowManager = new WorkflowManager();
    await workflowManager.initialize();

    actionRouter = new ActionRouter(mockGptManager, workflowManager);
  });

  afterEach(async () => {
    // Clean up
    await fs.remove(testWorkflowsDir);
    await fs.remove(testBackupDir);
  });

  describe("CREATE", () => {
    test("should create workflow successfully", async () => {
      const prompt = "Create a simple anime workflow";
      const context = {};
      const actionKeys = ["CREATE"];

      const result = await actionRouter.processRequest(
        prompt,
        context,
        actionKeys
      );

      expect(result.action).toBe("CREATE");
      expect(result.success).toBe(true);
      expect(result.workflow).toBeDefined();
      expect(result.workflow.id).toMatch(/create_a_simple_\d+/);
      expect(result.workflow.content).toBeDefined();
    });

    test("should handle GPT analysis for CREATE action", async () => {
      const prompt = "Create a landscape workflow";
      const context = {};
      const actionKeys = [];

      const result = await actionRouter.processRequest(
        prompt,
        context,
        actionKeys
      );

      expect(result.action).toBe("CREATE");
      expect(result.success).toBe(true);
      expect(result.analysis).toBeDefined();
    });
  });

  describe("EDIT", () => {
    test("should edit existing workflow", async () => {
      // First create a workflow
      const createResult = await actionRouter.processRequest(
        "Create a test workflow",
        {},
        ["CREATE"]
      );
      const workflowId = createResult.workflow.id;

      // Then edit it
      const editPrompt = "Edit the workflow to use different settings";
      const context = { workflowId };
      const actionKeys = ["EDIT"];

      const result = await actionRouter.processRequest(
        editPrompt,
        context,
        actionKeys
      );

      expect(result.action).toBe("EDIT");
      expect(result.success).toBe(true);
      expect(result.workflow).toBeDefined();
      expect(result.workflow.id).toBe(workflowId);
    });

    test("should handle non-existent workflow for EDIT", async () => {
      const editPrompt = "Edit the workflow";
      const context = { workflowId: "non_existent" };
      const actionKeys = ["EDIT"];

      await expect(
        actionRouter.processRequest(editPrompt, context, actionKeys)
      ).rejects.toThrow("Workflow 'non_existent' not found");
    });
  });

  describe("DELETE", () => {
    test("should delete existing workflow", async () => {
      // First create a workflow
      const createResult = await actionRouter.processRequest(
        "Create a test workflow",
        {},
        ["CREATE"]
      );
      const workflowId = createResult.workflow.id;

      // Then delete it
      const deletePrompt = "Delete the workflow";
      const context = { workflowId };
      const actionKeys = ["DELETE"];

      const result = await actionRouter.processRequest(
        deletePrompt,
        context,
        actionKeys
      );

      expect(result.action).toBe("DELETE");
      expect(result.success).toBe(true);
      expect(result.message).toContain("deleted");
    });

    test("should handle non-existent workflow for DELETE", async () => {
      const deletePrompt = "Delete the workflow";
      const context = { workflowId: "non_existent" };
      const actionKeys = ["DELETE"];

      await expect(
        actionRouter.processRequest(deletePrompt, context, actionKeys)
      ).rejects.toThrow("Workflow 'non_existent' not found");
    });
  });

  describe("LIST", () => {
    test("should list workflows", async () => {
      // Create some test workflows
      await actionRouter.processRequest("Create workflow 1", {}, ["CREATE"]);
      await actionRouter.processRequest("Create workflow 2", {}, ["CREATE"]);

      const listPrompt = "List all workflows";
      const context = {};
      const actionKeys = ["LIST"];

      const result = await actionRouter.processRequest(
        listPrompt,
        context,
        actionKeys
      );

      expect(result.action).toBe("LIST");
      expect(result.success).toBe(true);
      expect(result.workflows).toBeDefined();
      expect(result.workflows.length).toBeGreaterThanOrEqual(2);
    });

    test("should return empty list when no workflows exist", async () => {
      const listPrompt = "List all workflows";
      const context = {};
      const actionKeys = ["LIST"];

      const result = await actionRouter.processRequest(
        listPrompt,
        context,
        actionKeys
      );

      expect(result.action).toBe("LIST");
      expect(result.success).toBe(true);
      expect(result.workflows).toEqual([]);
      expect(result.count).toBe(0);
    });
  });

  describe("SEARCH", () => {
    test("should search workflows", async () => {
      // Create a workflow with specific content
      await actionRouter.processRequest("Create anime workflow", {}, [
        "CREATE",
      ]);

      const searchPrompt = "Search for anime workflows";
      const context = {};
      const actionKeys = ["SEARCH"];

      const result = await actionRouter.processRequest(
        searchPrompt,
        context,
        actionKeys
      );

      expect(result.action).toBe("SEARCH");
      expect(result.success).toBe(true);
      expect(result.results).toBeDefined();
    });

    test("should return empty results when no matches found", async () => {
      const searchPrompt = "Search for non-existent content";
      const context = {};
      const actionKeys = ["SEARCH"];

      const result = await actionRouter.processRequest(
        searchPrompt,
        context,
        actionKeys
      );

      expect(result.action).toBe("SEARCH");
      expect(result.success).toBe(true);
      expect(result.results).toEqual([]);
    });
  });

  describe("Action Detection", () => {
    test("should detect CREATE action from prompt", async () => {
      const prompt = "Create a new workflow for image generation";
      const context = {};
      const actionKeys = [];

      const result = await actionRouter.processRequest(
        prompt,
        context,
        actionKeys
      );

      expect(result.action).toBe("CREATE");
      expect(result.success).toBe(true);
    });

    test("should detect EDIT action from prompt", async () => {
      // Create a workflow first
      const createResult = await actionRouter.processRequest(
        "Create test workflow",
        {},
        ["CREATE"]
      );
      const workflowId = createResult.workflow.id;

      const prompt = "Modify the workflow to add more nodes";
      const context = { workflowId };
      const actionKeys = [];

      const result = await actionRouter.processRequest(
        prompt,
        context,
        actionKeys
      );

      expect(result.action).toBe("EDIT");
      expect(result.success).toBe(true);
    });

    test("should detect DELETE action from prompt", async () => {
      // Create a workflow first
      const createResult = await actionRouter.processRequest(
        "Create test workflow",
        {},
        ["CREATE"]
      );
      const workflowId = createResult.workflow.id;

      const prompt = "Remove the workflow";
      const context = { workflowId };
      const actionKeys = [];

      const result = await actionRouter.processRequest(
        prompt,
        context,
        actionKeys
      );

      expect(result.action).toBe("DELETE");
      expect(result.success).toBe(true);
    });

    test("should detect LIST action from prompt", async () => {
      const prompt = "Show me all workflows";
      const context = {};
      const actionKeys = [];

      const result = await actionRouter.processRequest(
        prompt,
        context,
        actionKeys
      );

      expect(result.action).toBe("LIST");
      expect(result.success).toBe(true);
    });

    test("should detect SEARCH action from prompt", async () => {
      const prompt = "Find workflows with anime content";
      const context = {};
      const actionKeys = [];

      const result = await actionRouter.processRequest(
        prompt,
        context,
        actionKeys
      );

      expect(result.action).toBe("SEARCH");
      expect(result.success).toBe(true);
    });
  });

  describe("Error Handling", () => {
    test("should handle unknown action", async () => {
      const prompt = "Some unknown command";
      const context = {};
      const actionKeys = [];

      const result = await actionRouter.processRequest(
        prompt,
        context,
        actionKeys
      );

      expect(result.action).toBe("LIST"); // Defaults to LIST for unknown actions
      expect(result.success).toBe(true);
      expect(result.workflows).toBeDefined();
    });

    test("should handle GPT analysis failure", async () => {
      // Mock GPT failure
      mockGptManager.analyzePrompt = jest
        .fn()
        .mockRejectedValue(new Error("GPT failed"));

      const prompt = "Create a workflow";
      const context = {};
      const actionKeys = [];

      await expect(
        actionRouter.processRequest(prompt, context, actionKeys)
      ).rejects.toThrow("GPT failed");
    });

    test("should handle workflow creation failure", async () => {
      // Mock workflow creation failure
      workflowManager.createWorkflow = jest
        .fn()
        .mockRejectedValue(new Error("Creation failed"));

      const prompt = "Create a workflow";
      const context = {};
      const actionKeys = ["CREATE"];

      await expect(
        actionRouter.processRequest(prompt, context, actionKeys)
      ).rejects.toThrow("Creation failed");
    });
  });

  describe("Context Handling", () => {
    test("should use workflowId from context for EDIT", async () => {
      // Create a workflow
      const createResult = await actionRouter.processRequest(
        "Create test workflow",
        {},
        ["CREATE"]
      );
      const workflowId = createResult.workflow.id;

      const prompt = "Edit this workflow";
      const context = { workflowId };
      const actionKeys = ["EDIT"];

      const result = await actionRouter.processRequest(
        prompt,
        context,
        actionKeys
      );

      expect(result.action).toBe("EDIT");
      expect(result.success).toBe(true);
      expect(result.workflow.id).toBe(workflowId);
    });

    test("should extract workflowId from prompt if not in context", async () => {
      // Create a workflow
      const createResult = await actionRouter.processRequest(
        "Create test workflow",
        {},
        ["CREATE"]
      );
      const workflowId = createResult.workflow.id;

      const prompt = `Edit the workflow ${workflowId}`;
      const context = {};
      const actionKeys = ["EDIT"];

      const result = await actionRouter.processRequest(
        prompt,
        context,
        actionKeys
      );

      expect(result.action).toBe("EDIT");
      expect(result.success).toBe(true);
      expect(result.workflow.id).toBe(workflowId);
    });
  });
});
