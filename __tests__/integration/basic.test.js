const ActionRouter = require("../../services/ActionRouter");
const MockGptManager = require("../../services/MockGptManager");
const WorkflowManager = require("../../services/WorkflowManager");
const fs = require("fs-extra");

describe("Basic Integration Tests", () => {
  let actionRouter;
  let mockGptManager;
  let workflowManager;
  let testWorkflowsDir;
  let testBackupDir;

  beforeAll(async () => {
    // Create unique test directories
    const testId = Date.now() + Math.random().toString(36).substr(2, 9);
    testWorkflowsDir = `/tmp/test-workflows-basic-${testId}`;
    testBackupDir = `/tmp/test-backups-basic-${testId}`;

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

  afterAll(async () => {
    // Clean up``
    await fs.remove(testWorkflowsDir);
    await fs.remove(testBackupDir);
  });

  test("CREATE - should create a workflow successfully", async () => {
    const result = await actionRouter.processRequest(
      "Create a simple workflow",
      {},
      ["CREATE"]
    );

    expect(result.action).toBe("CREATE");
    expect(result.success).toBe(true);
    expect(result.workflow).toBeDefined();
    expect(result.workflow.id).toMatch(/create_a_simple_\d+/);
  });

  test("LIST - should list workflows", async () => {
    const result = await actionRouter.processRequest("List all workflows", {}, [
      "LIST",
    ]);

    expect(result.action).toBe("LIST");
    expect(result.success).toBe(true);
    expect(result.workflows).toBeDefined();
    expect(Array.isArray(result.workflows)).toBe(true);
  });

  test("CREATE and EDIT - should create then edit a workflow", async () => {
    // Create workflow
    const createResult = await actionRouter.processRequest(
      "Create test workflow",
      {},
      ["CREATE"]
    );

    expect(createResult.success).toBe(true);
    const workflowId = createResult.workflow.id;

    // Edit workflow
    const editResult = await actionRouter.processRequest(
      "Edit the workflow",
      { workflowId },
      ["EDIT"]
    );

    expect(editResult.action).toBe("EDIT");
    expect(editResult.success).toBe(true);
    expect(editResult.workflow.id).toBe(workflowId);
  });

  test("CREATE and DELETE - should create then delete a workflow", async () => {
    // Create workflow
    const createResult = await actionRouter.processRequest(
      "Create workflow to delete",
      {},
      ["CREATE"]
    );

    expect(createResult.success).toBe(true);
    const workflowId = createResult.workflow.id;

    // Delete workflow
    const deleteResult = await actionRouter.processRequest(
      "Delete the workflow",
      { workflowId },
      ["DELETE"]
    );

    expect(deleteResult.action).toBe("DELETE");
    expect(deleteResult.success).toBe(true);
    expect(deleteResult.message).toContain("deleted");
  });

  test("SEARCH - should search workflows", async () => {
    // Create a workflow first
    await actionRouter.processRequest("Create anime workflow", {}, ["CREATE"]);

    // Search workflows
    const result = await actionRouter.processRequest("Search for anime", {}, [
      "SEARCH",
    ]);

    expect(result.action).toBe("SEARCH");
    expect(result.success).toBe(true);
    expect(result.results).toBeDefined();
  });

  test("Action Detection - should detect actions from prompts", async () => {
    const createResult = await actionRouter.processRequest(
      "Create a new workflow",
      {},
      []
    );
    expect(createResult.action).toBe("CREATE");

    const listResult = await actionRouter.processRequest(
      "Show me all workflows",
      {},
      []
    );
    expect(listResult.action).toBe("LIST");
  });
});
