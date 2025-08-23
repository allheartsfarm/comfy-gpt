const fs = require("fs-extra");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

class WorkflowManager {
  constructor() {
    this.workflowsDir =
      process.env.COMFYUI_WORKFLOWS_DIR || "/workspace/workflows";
    this.backupDir = process.env.COMFYUI_BACKUP_DIR || "/workspace/backups";
    this.isInitialized = false;
    this.initialize();
  }

  async initialize() {
    try {
      // Create directories if they don't exist
      await fs.ensureDir(this.workflowsDir);
      await fs.ensureDir(this.backupDir);

      this.isInitialized = true;
      console.log(`✅ Workflow Manager initialized`);
      console.log(`📁 Workflows directory: ${this.workflowsDir}`);
      console.log(`💾 Backup directory: ${this.backupDir}`);
    } catch (error) {
      console.error("❌ Failed to initialize Workflow Manager:", error.message);
    }
  }

  isReady() {
    return this.isInitialized;
  }

  async listWorkflows() {
    try {
      const files = await fs.readdir(this.workflowsDir);
      const workflows = [];

      for (const file of files) {
        if (file.endsWith(".json")) {
          const filePath = path.join(this.workflowsDir, file);
          const stats = await fs.stat(filePath);

          try {
            const content = await fs.readFile(filePath, "utf8");
            const workflow = JSON.parse(content);

            workflows.push({
              id: path.basename(file, ".json"),
              name: file,
              path: filePath,
              size: stats.size,
              modified: stats.mtime,
              nodeCount: Object.keys(workflow).length,
              preview: this.generatePreview(workflow),
            });
          } catch (parseError) {
            console.warn(
              `Failed to parse workflow ${file}:`,
              parseError.message
            );
          }
        }
      }

      return workflows.sort((a, b) => b.modified - a.modified);
    } catch (error) {
      console.error("Error listing workflows:", error);
      throw new Error(`Failed to list workflows: ${error.message}`);
    }
  }

  async getWorkflow(id) {
    try {
      const filePath = path.join(this.workflowsDir, `${id}.json`);

      if (!(await fs.pathExists(filePath))) {
        return null;
      }

      const content = await fs.readFile(filePath, "utf8");
      const workflow = JSON.parse(content);
      const stats = await fs.stat(filePath);

      return {
        id,
        name: `${id}.json`,
        path: filePath,
        content: workflow,
        size: stats.size,
        modified: stats.mtime,
        nodeCount: Object.keys(workflow).length,
      };
    } catch (error) {
      console.error(`Error getting workflow ${id}:`, error);
      throw new Error(`Failed to get workflow: ${error.message}`);
    }
  }

  async createWorkflow(name, content) {
    try {
      // Validate workflow content
      if (!content || typeof content !== "object") {
        throw new Error("Invalid workflow content");
      }

      // Generate unique ID if name is not provided
      const workflowId = name || `workflow_${uuidv4().substring(0, 8)}`;
      
      // Try to create with original name, then append _2, _3, etc. if it exists
      let finalWorkflowId = workflowId;
      let fileName = `${finalWorkflowId}.json`;
      let filePath = path.join(this.workflowsDir, fileName);
      let counter = 1;

      while (await fs.pathExists(filePath)) {
        counter++;
        finalWorkflowId = `${workflowId}_${counter}`;
        fileName = `${finalWorkflowId}.json`;
        filePath = path.join(this.workflowsDir, fileName);
      }

      // Save workflow
      await fs.writeFile(filePath, JSON.stringify(content, null, 2));

      console.log(`✅ Created workflow: ${fileName}`);

      return {
        id: finalWorkflowId,
        name: fileName,
        path: filePath,
        content,
        nodeCount: Object.keys(content).length,
      };
    } catch (error) {
      console.error("Error creating workflow:", error);
      throw new Error(`Failed to create workflow: ${error.message}`);
    }
  }

  async updateWorkflow(id, content) {
    try {
      const filePath = path.join(this.workflowsDir, `${id}.json`);

      if (!(await fs.pathExists(filePath))) {
        throw new Error(`Workflow '${id}' not found`);
      }

      // Create backup
      await this.createBackup(id);

      // Validate workflow content
      if (!content || typeof content !== "object") {
        throw new Error("Invalid workflow content");
      }

      // Update workflow
      await fs.writeFile(filePath, JSON.stringify(content, null, 2));

      console.log(`✅ Updated workflow: ${id}.json`);

      return {
        id,
        name: `${id}.json`,
        path: filePath,
        content,
        nodeCount: Object.keys(content).length,
      };
    } catch (error) {
      console.error(`Error updating workflow ${id}:`, error);
      throw new Error(`Failed to update workflow: ${error.message}`);
    }
  }

  async deleteWorkflow(id) {
    try {
      const filePath = path.join(this.workflowsDir, `${id}.json`);

      if (!(await fs.pathExists(filePath))) {
        throw new Error(`Workflow '${id}' not found`);
      }

      // Create backup before deletion
      await this.createBackup(id);

      // Delete workflow
      await fs.remove(filePath);

      console.log(`✅ Deleted workflow: ${id}.json`);

      return { id, deleted: true };
    } catch (error) {
      console.error(`Error deleting workflow ${id}:`, error);
      throw new Error(`Failed to delete workflow: ${error.message}`);
    }
  }

  async searchWorkflows(query) {
    try {
      const workflows = await this.listWorkflows();
      const results = [];

      for (const workflow of workflows) {
        const content = await this.getWorkflow(workflow.id);
        if (content) {
          const searchText = JSON.stringify(content.content).toLowerCase();
          if (searchText.includes(query.toLowerCase())) {
            results.push({
              ...workflow,
              matchType: "content",
              relevance: this.calculateRelevance(searchText, query),
            });
          }
        }
      }

      return results.sort((a, b) => b.relevance - a.relevance);
    } catch (error) {
      console.error("Error searching workflows:", error);
      throw new Error(`Failed to search workflows: ${error.message}`);
    }
  }

  async createBackup(id) {
    try {
      const sourcePath = path.join(this.workflowsDir, `${id}.json`);
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const backupPath = path.join(this.backupDir, `${id}_${timestamp}.json`);

      if (await fs.pathExists(sourcePath)) {
        await fs.copy(sourcePath, backupPath);
        console.log(`💾 Created backup: ${backupPath}`);
      }
    } catch (error) {
      console.warn(`Failed to create backup for ${id}:`, error.message);
    }
  }

  generatePreview(workflow) {
    try {
      const nodeTypes = new Set();
      Object.values(workflow).forEach((node) => {
        if (node.class_type) {
          nodeTypes.add(node.class_type);
        }
      });

      return {
        nodeTypes: Array.from(nodeTypes).slice(0, 5),
        totalNodes: Object.keys(workflow).length,
      };
    } catch (error) {
      return { nodeTypes: [], totalNodes: 0 };
    }
  }

  calculateRelevance(text, query) {
    const queryWords = query.toLowerCase().split(" ");
    let relevance = 0;

    queryWords.forEach((word) => {
      const matches = (text.match(new RegExp(word, "gi")) || []).length;
      relevance += matches;
    });

    return relevance;
  }

  async validateWorkflow(content) {
    try {
      if (!content || typeof content !== "object") {
        return { valid: false, error: "Content must be an object" };
      }

      // Check for basic ComfyUI workflow structure
      const hasNodes = Object.keys(content).length > 0;
      const hasValidNodes = Object.values(content).some(
        (node) => node && typeof node === "object" && node.class_type
      );

      if (!hasNodes) {
        return {
          valid: false,
          error: "Workflow must contain at least one node",
        };
      }

      if (!hasValidNodes) {
        return {
          valid: false,
          error: "Workflow must contain valid nodes with class_type",
        };
      }

      return { valid: true };
    } catch (error) {
      return { valid: false, error: error.message };
    }
  }
}

module.exports = WorkflowManager;
