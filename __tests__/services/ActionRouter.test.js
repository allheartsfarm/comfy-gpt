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

  describe("Workflow name sanitization", () => {
    it("should sanitize workflow names with .json extensions", () => {
      expect(actionRouter.sanitizeWorkflowName("test.json")).toBe("test");
      expect(actionRouter.sanitizeWorkflowName("workflow.JSON")).toBe(
        "workflow"
      );
      expect(actionRouter.sanitizeWorkflowName("my_workflow.json")).toBe(
        "my_workflow"
      );
    });

    it("should sanitize workflow names with .json.json extensions", () => {
      expect(actionRouter.sanitizeWorkflowName("test.json.json")).toBe("test_json");
      expect(actionRouter.sanitizeWorkflowName("workflow.JSON.json")).toBe(
        "workflow_JSON"
      );
      expect(actionRouter.sanitizeWorkflowName("my_workflow.json.JSON")).toBe(
        "my_workflow_json"
      );
    });

    it("should handle workflow names without extensions", () => {
      expect(actionRouter.sanitizeWorkflowName("test")).toBe("test");
      expect(actionRouter.sanitizeWorkflowName("my_workflow")).toBe(
        "my_workflow"
      );
      expect(actionRouter.sanitizeWorkflowName("workflow_123")).toBe(
        "workflow_123"
      );
    });

    it("should sanitize invalid characters", () => {
      expect(actionRouter.sanitizeWorkflowName("test@workflow.json")).toBe(
        "test_workflow"
      );
      expect(actionRouter.sanitizeWorkflowName("my-workflow.json")).toBe(
        "my-workflow"
      );
      expect(
        actionRouter.sanitizeWorkflowName("workflow with spaces.json")
      ).toBe("workflow_with_spaces");
    });

    it("should handle edge cases", () => {
      expect(actionRouter.sanitizeWorkflowName("")).toBe(null);
      expect(actionRouter.sanitizeWorkflowName(null)).toBe(null);
      expect(actionRouter.sanitizeWorkflowName(undefined)).toBe(null);
      expect(actionRouter.sanitizeWorkflowName(".json")).toBe("workflow");
      expect(actionRouter.sanitizeWorkflowName("..json")).toBe("_");
    });
  });

  describe("generateWorkflowName .json protection", () => {
    it("should not generate names with .json extensions", () => {
      const name1 = actionRouter.generateWorkflowName("create a test workflow");
      const name2 = actionRouter.generateWorkflowName(
        "generate an image workflow"
      );
      const name3 = actionRouter.generateWorkflowName("make a simple workflow");

      expect(name1).not.toContain(".json");
      expect(name2).not.toContain(".json");
      expect(name3).not.toContain(".json");
    });

    it("should handle prompts that contain .json", () => {
      const name = actionRouter.generateWorkflowName(
        "create a workflow.json file"
      );
      expect(name).not.toContain(".json");
    });
  });
});
