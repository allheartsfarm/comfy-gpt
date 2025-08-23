const WorkflowManager = require("../../services/WorkflowManager");
const fs = require("fs-extra");
const path = require("path");

describe("WorkflowManager", () => {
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

    // Create WorkflowManager with test paths
    process.env.COMFYUI_WORKFLOWS_DIR = testWorkflowsDir;
    process.env.COMFYUI_BACKUP_DIR = testBackupDir;

    workflowManager = new WorkflowManager();
    await workflowManager.initialize();
  });

  afterEach(async () => {
    // Clean up
    await fs.remove(testWorkflowsDir);
    await fs.remove(testBackupDir);
  });

  describe("CREATE", () => {
    test("should create a new workflow successfully", async () => {
      const workflowName = "test_workflow";
      const workflowContent = {
        1: {
          class_type: "CheckpointLoaderSimple",
          inputs: {
            ckpt_name: "test_model.ckpt",
          },
        },
      };

      const result = await workflowManager.createWorkflow(
        workflowName,
        workflowContent
      );

      expect(result).toBeDefined();
      expect(result.id).toBe(workflowName);
      expect(result.content).toEqual(workflowContent);

      // Verify file exists
      const filePath = path.join(testWorkflowsDir, `${workflowName}.json`);
      expect(await fs.pathExists(filePath)).toBe(true);
    });

    test("should create workflow with _2 suffix when name already exists", async () => {
      const workflowName = "duplicate_workflow";
      const workflowContent = { "1": { class_type: "TestNode" } };

      // Create first workflow
      const result1 = await workflowManager.createWorkflow(workflowName, workflowContent);
      expect(result1.id).toBe(workflowName);
      expect(result1.name).toBe(`${workflowName}.json`);

      // Try to create duplicate - should create with _2 suffix
      const result2 = await workflowManager.createWorkflow(workflowName, workflowContent);
      expect(result2.id).toBe(`${workflowName}_2`);
      expect(result2.name).toBe(`${workflowName}_2.json`);

      // Try to create another duplicate - should create with _3 suffix
      const result3 = await workflowManager.createWorkflow(workflowName, workflowContent);
      expect(result3.id).toBe(`${workflowName}_3`);
      expect(result3.name).toBe(`${workflowName}_3.json`);
    });

    test("should handle .json.json names correctly with _2, _3 suffixes", async () => {
      const workflowName = "test_workflow.json"; // Name with .json extension
      const workflowContent = { "1": { class_type: "TestNode" } };

      // Create first workflow - WorkflowManager uses name as-is
      const result1 = await workflowManager.createWorkflow(workflowName, workflowContent);
      expect(result1.id).toBe("test_workflow.json");
      expect(result1.name).toBe("test_workflow.json.json");

      // Try to create duplicate - should create with _2 suffix
      const result2 = await workflowManager.createWorkflow(workflowName, workflowContent);
      expect(result2.id).toBe("test_workflow.json_2");
      expect(result2.name).toBe("test_workflow.json_2.json");

      // Try to create another duplicate - should create with _3 suffix
      const result3 = await workflowManager.createWorkflow(workflowName, workflowContent);
      expect(result3.id).toBe("test_workflow.json_3");
      expect(result3.name).toBe("test_workflow.json_3.json");

      // Verify no .json.json.json files were created (the loop prevents this)
      const files = await fs.readdir(testWorkflowsDir);
      const jsonJsonJsonFiles = files.filter(f => f.includes('.json.json.json'));
      expect(jsonJsonJsonFiles).toHaveLength(0);
    });

    test("should validate workflow content", async () => {
      const invalidContent = "not a valid workflow";

      await expect(
        workflowManager.createWorkflow("invalid_workflow", invalidContent)
      ).rejects.toThrow("Invalid workflow content");
    });
  });

  describe("LIST", () => {
    test("should list workflows correctly", async () => {
      // Create test workflows
      const workflows = [
        { name: "workflow1", content: { 1: { class_type: "TestNode1" } } },
        { name: "workflow2", content: { 1: { class_type: "TestNode2" } } },
      ];

      for (const workflow of workflows) {
        await workflowManager.createWorkflow(workflow.name, workflow.content);
      }

      const result = await workflowManager.listWorkflows();

      expect(result).toHaveLength(2);
      // Check that both workflows exist (order might vary)
      const workflowIds = result.map((w) => w.id);
      expect(workflowIds).toContain("workflow1");
      expect(workflowIds).toContain("workflow2");
      expect(result[0].nodeCount).toBe(1);
      expect(result[1].nodeCount).toBe(1);
    });

    test("should return empty array when no workflows exist", async () => {
      const result = await workflowManager.listWorkflows();
      expect(result).toEqual([]);
    });
  });

  describe("GET", () => {
    test("should get workflow by id", async () => {
      const workflowName = "test_workflow";
      const workflowContent = {
        1: {
          class_type: "CheckpointLoaderSimple",
          inputs: { ckpt_name: "test_model.ckpt" },
        },
      };

      await workflowManager.createWorkflow(workflowName, workflowContent);
      const result = await workflowManager.getWorkflow(workflowName);

      expect(result).toBeDefined();
      expect(result.id).toBe(workflowName);
      expect(result.content).toEqual(workflowContent);
    });

    test("should return null for non-existent workflow", async () => {
      const result = await workflowManager.getWorkflow("non_existent");
      expect(result).toBeNull();
    });
  });

  describe("EDIT", () => {
    test("should edit existing workflow", async () => {
      const workflowName = "edit_test_workflow";
      const originalContent = {
        1: { class_type: "OriginalNode" },
      };
      const newContent = {
        1: { class_type: "ModifiedNode" },
        2: { class_type: "NewNode" },
      };

      await workflowManager.createWorkflow(workflowName, originalContent);
      const result = await workflowManager.updateWorkflow(
        workflowName,
        newContent
      );

      expect(result).toBeDefined();
      expect(result.content).toEqual(newContent);
      expect(result.nodeCount).toBe(2);
    });

    test("should create backup before editing", async () => {
      const workflowName = "backup_test_workflow";
      const originalContent = { 1: { class_type: "OriginalNode" } };
      const newContent = { 1: { class_type: "ModifiedNode" } };

      await workflowManager.createWorkflow(workflowName, originalContent);
      await workflowManager.updateWorkflow(workflowName, newContent);

      // Check if backup was created
      const backupFiles = await fs.readdir(testBackupDir);
      expect(backupFiles.length).toBeGreaterThan(0);

      const backupFile = backupFiles.find((file) =>
        file.includes(workflowName)
      );
      expect(backupFile).toBeDefined();
    });

    test("should throw error when editing non-existent workflow", async () => {
      const newContent = { 1: { class_type: "TestNode" } };

      await expect(
        workflowManager.updateWorkflow("non_existent", newContent)
      ).rejects.toThrow("Workflow 'non_existent' not found");
    });
  });

  describe("DELETE", () => {
    test("should delete workflow successfully", async () => {
      const workflowName = "delete_test_workflow";
      const workflowContent = { 1: { class_type: "TestNode" } };

      await workflowManager.createWorkflow(workflowName, workflowContent);

      // Verify workflow exists
      expect(await workflowManager.getWorkflow(workflowName)).toBeDefined();

      // Delete workflow
      await workflowManager.deleteWorkflow(workflowName);

      // Verify workflow is deleted
      expect(await workflowManager.getWorkflow(workflowName)).toBeNull();
    });

    test("should throw error when deleting non-existent workflow", async () => {
      await expect(
        workflowManager.deleteWorkflow("non_existent")
      ).rejects.toThrow("Workflow 'non_existent' not found");
    });
  });

  describe("Utility Methods", () => {
    test("should generate preview correctly", () => {
      const workflow = {
        1: { class_type: "CheckpointLoaderSimple" },
        2: { class_type: "KSampler" },
        3: { class_type: "VAEDecode" },
      };

      const preview = workflowManager.generatePreview(workflow);

      expect(preview).toBeDefined();
      expect(preview.nodeTypes).toContain("CheckpointLoaderSimple");
      expect(preview.nodeTypes).toContain("KSampler");
      expect(preview.nodeTypes).toContain("VAEDecode");
      expect(preview.totalNodes).toBe(3);
    });

    test("should validate workflow structure", async () => {
      const validWorkflow = {
        1: { class_type: "TestNode", inputs: {} },
      };

      const result = await workflowManager.validateWorkflow(validWorkflow);
      expect(result.valid).toBe(true);
    });

    test("should reject invalid workflow structure", async () => {
      const invalidWorkflow = "not an object";

      const result = await workflowManager.validateWorkflow(invalidWorkflow);
      expect(result.valid).toBe(false);
    });
  });
});
