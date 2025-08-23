class ActionRouter {
  constructor(gptManager, workflowManager) {
    this.gptManager = gptManager;
    this.workflowManager = workflowManager;
    this.actionHandlers = {
      CREATE: this.handleCreate.bind(this),
      EDIT: this.handleEdit.bind(this),
      DELETE: this.handleDelete.bind(this),
      LIST: this.handleList.bind(this),
      SEARCH: this.handleSearch.bind(this),
    };
  }

  async processRequest(prompt, context = {}, actionKeys = []) {
    try {
      console.log(`🔄 Processing request: ${prompt.substring(0, 100)}...`);

      // Analyze the prompt using GPT
      const analysis = await this.gptManager.analyzePrompt(prompt, context);
      console.log(`📊 GPT Analysis:`, analysis);

      // Check if specific action keys were provided
      if (actionKeys.length > 0) {
        const validActions = actionKeys.filter((key) =>
          this.actionHandlers.hasOwnProperty(key.toUpperCase())
        );

        if (validActions.length > 0) {
          // Use the first valid action key
          const action = validActions[0].toUpperCase();
          console.log(`🎯 Using specified action: ${action}`);
          return await this.executeAction(action, prompt, analysis, context);
        }
      }

      // Use GPT's suggested action
      const action = analysis.action?.toUpperCase();
      if (!action || !this.actionHandlers[action]) {
        console.warn(`⚠️ Unknown action: ${action}, defaulting to LIST`);
        return await this.handleList(prompt, analysis, context);
      }

      return await this.executeAction(action, prompt, analysis, context);
    } catch (error) {
      console.error("❌ Error in ActionRouter:", error);
      throw new Error(`Action processing failed: ${error.message}`);
    }
  }

  async executeAction(action, prompt, analysis, context) {
    const handler = this.actionHandlers[action];
    if (!handler) {
      throw new Error(`No handler found for action: ${action}`);
    }

    console.log(`⚡ Executing action: ${action}`);
    return await handler(prompt, analysis, context);
  }

  async handleCreate(prompt, analysis, context) {
    try {
      console.log(`🆕 Creating new workflow...`);

      // Generate workflow content using GPT
      const workflowContent = await this.gptManager.generateWorkflow(
        prompt,
        analysis.parameters || {}
      );

      // Validate the generated workflow
      const validation = await this.workflowManager.validateWorkflow(
        workflowContent
      );
      if (!validation.valid) {
        throw new Error(`Generated workflow is invalid: ${validation.error}`);
      }

      // Create the workflow file
      const workflowName =
        this.sanitizeWorkflowName(analysis.workflowName) ||
        this.generateWorkflowName(prompt);
      const result = await this.workflowManager.createWorkflow(
        workflowName,
        workflowContent
      );

      return {
        action: "CREATE",
        success: true,
        workflow: result,
        message: `Successfully created workflow: ${result.name}`,
        analysis: analysis,
      };
    } catch (error) {
      console.error("❌ Error creating workflow:", error);
      throw new Error(`Workflow creation failed: ${error.message}`);
    }
  }

  async handleEdit(prompt, analysis, context) {
    try {
      console.log(`✏️ Editing workflow...`);

      // Determine which workflow to edit
      const workflowId =
        this.sanitizeWorkflowName(analysis.workflowName) || context.workflowId;
      if (!workflowId) {
        throw new Error(
          "No workflow specified for editing. Please provide a workflow name or ID."
        );
      }

      // Get the existing workflow
      const existingWorkflow = await this.workflowManager.getWorkflow(
        workflowId
      );
      if (!existingWorkflow) {
        throw new Error(`Workflow '${workflowId}' not found`);
      }

      // Modify the workflow using GPT
      const modifiedContent = await this.gptManager.modifyWorkflow(
        existingWorkflow.content,
        prompt
      );

      // Validate the modified workflow
      const validation = await this.workflowManager.validateWorkflow(
        modifiedContent
      );
      if (!validation.valid) {
        throw new Error(`Modified workflow is invalid: ${validation.error}`);
      }

      // Update the workflow
      const result = await this.workflowManager.updateWorkflow(
        workflowId,
        modifiedContent
      );

      return {
        action: "EDIT",
        success: true,
        workflow: result,
        message: `Successfully updated workflow: ${result.name}`,
        analysis: analysis,
      };
    } catch (error) {
      console.error("❌ Error editing workflow:", error);
      throw new Error(`Workflow editing failed: ${error.message}`);
    }
  }

  async handleDelete(prompt, analysis, context) {
    try {
      console.log(`🗑️ Deleting workflow...`);

      // Determine which workflow to delete
      const workflowId =
        this.sanitizeWorkflowName(analysis.workflowName) || context.workflowId;
      if (!workflowId) {
        throw new Error(
          "No workflow specified for deletion. Please provide a workflow name or ID."
        );
      }

      // Check if workflow exists
      const existingWorkflow = await this.workflowManager.getWorkflow(
        workflowId
      );
      if (!existingWorkflow) {
        throw new Error(`Workflow '${workflowId}' not found`);
      }

      // Delete the workflow
      const result = await this.workflowManager.deleteWorkflow(workflowId);

      return {
        action: "DELETE",
        success: true,
        result: result,
        message: `Successfully deleted workflow: ${workflowId}`,
        analysis: analysis,
      };
    } catch (error) {
      console.error("❌ Error deleting workflow:", error);
      throw new Error(`Workflow deletion failed: ${error.message}`);
    }
  }

  async handleList(prompt, analysis, context) {
    try {
      console.log(`📋 Listing workflows...`);

      const workflows = await this.workflowManager.listWorkflows();

      return {
        action: "LIST",
        success: true,
        workflows: workflows,
        count: workflows.length,
        message: `Found ${workflows.length} workflow(s)`,
        analysis: analysis,
      };
    } catch (error) {
      console.error("❌ Error listing workflows:", error);
      throw new Error(`Workflow listing failed: ${error.message}`);
    }
  }

  async handleSearch(prompt, analysis, context) {
    try {
      console.log(`🔍 Searching workflows...`);

      // Extract search query from prompt or analysis
      const searchQuery = analysis.parameters?.query || prompt;
      if (!searchQuery) {
        throw new Error("No search query provided");
      }

      const results = await this.workflowManager.searchWorkflows(searchQuery);

      return {
        action: "SEARCH",
        success: true,
        query: searchQuery,
        results: results,
        count: results.length,
        message: `Found ${results.length} matching workflow(s) for "${searchQuery}"`,
        analysis: analysis,
      };
    } catch (error) {
      console.error("❌ Error searching workflows:", error);
      throw new Error(`Workflow search failed: ${error.message}`);
    }
  }

  generateWorkflowName(prompt) {
    // Extract a meaningful name from the prompt
    const words = prompt.toLowerCase().split(" ").slice(0, 3);
    const name = words.join("_").replace(/[^a-z0-9_]/g, "");
    const result = name || "new_workflow";

    // Ensure the name doesn't have .json extension
    if (result.toLowerCase().endsWith(".json")) {
      return result.slice(0, -5); // Remove '.json'
    }

    return result;
  }

  // Helper method to sanitize workflow names and prevent .json.json files
  sanitizeWorkflowName(name) {
    if (!name) return null;

    // Remove .json extension if it exists
    let sanitizedName = name;
    if (sanitizedName.toLowerCase().endsWith(".json")) {
      sanitizedName = sanitizedName.slice(0, -5); // Remove '.json'
    }

    // Remove any invalid characters
    sanitizedName = sanitizedName.replace(/[^a-zA-Z0-9_-]/g, "_");

    // Ensure it's not empty
    if (!sanitizedName || sanitizedName.trim() === "") {
      return "workflow";
    }

    return sanitizedName;
  }

  // Helper method to get available actions
  getAvailableActions() {
    return Object.keys(this.actionHandlers);
  }

  // Helper method to validate action
  isValidAction(action) {
    return this.actionHandlers.hasOwnProperty(action.toUpperCase());
  }
}

module.exports = ActionRouter;
