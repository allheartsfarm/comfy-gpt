const axios = require("axios");

const BASE_URL = "http://localhost:3000";

class ComprehensiveTester {
  constructor() {
    this.results = {
      passed: 0,
      failed: 0,
      errors: [],
    };
    this.createdWorkflows = [];
  }

  async log(message, type = "info") {
    const timestamp = new Date().toISOString();
    const prefix =
      type === "error"
        ? "❌"
        : type === "success"
        ? "✅"
        : type === "warning"
        ? "⚠️"
        : "ℹ️";
    console.log(`${prefix} [${timestamp}] ${message}`);
  }

  async test(testName, testFunction) {
    try {
      await this.log(`🧪 Testing: ${testName}`);
      await testFunction();
      this.results.passed++;
      await this.log(`✅ PASSED: ${testName}`, "success");
    } catch (error) {
      this.results.failed++;
      this.results.errors.push({ test: testName, error: error.message });
      await this.log(`❌ FAILED: ${testName} - ${error.message}`, "error");
    }
  }

  async runAllTests() {
    await this.log("🚀 Starting Comprehensive Test Suite");
    await this.log("=".repeat(60));

    // Health and Basic Routes
    await this.test("Health Check Endpoint", () => this.testHealthCheck());
    await this.test("404 Handler", () => this.test404Handler());

    // Workflow Management Routes
    await this.test("List Workflows (GET /workflows)", () =>
      this.testListWorkflows()
    );
    await this.test("Get Specific Workflow", () => this.testGetWorkflow());
    await this.test("Get Non-existent Workflow", () =>
      this.testGetNonExistentWorkflow()
    );

    // GPT Endpoint Tests
    await this.test("GPT Endpoint - Basic Request", () => this.testGptBasic());
    await this.test("GPT Endpoint - With Context", () =>
      this.testGptWithContext()
    );
    await this.test("GPT Endpoint - With Action Keys", () =>
      this.testGptWithActionKeys()
    );
    await this.test("GPT Endpoint - Invalid Input", () =>
      this.testGptInvalidInput()
    );
    await this.test("GPT Endpoint - Empty Prompt", () =>
      this.testGptEmptyPrompt()
    );

    // Action Router Tests
    await this.test("CREATE Action", () => this.testCreateAction());
    await this.test("LIST Action", () => this.testListAction());
    await this.test("SEARCH Action", () => this.testSearchAction());
    await this.test("EDIT Action", () => this.testEditAction());
    await this.test("DELETE Action", () => this.testDeleteAction());

    // Action Detection Tests
    await this.test("Action Detection - CREATE", () =>
      this.testCreateActionDetection()
    );
    await this.test("Action Detection - LIST", () =>
      this.testListActionDetection()
    );
    await this.test("Action Detection - SEARCH", () =>
      this.testSearchActionDetection()
    );
    await this.test("Action Detection - EDIT", () =>
      this.testEditActionDetection()
    );
    await this.test("Action Detection - DELETE", () =>
      this.testDeleteActionDetection()
    );

    // Action Keys Override Tests
    await this.test("Action Keys Override - CREATE", () =>
      this.testActionKeysOverride()
    );
    await this.test("Action Keys Override - LIST", () =>
      this.testActionKeysOverrideList()
    );
    await this.test("Action Keys Override - SEARCH", () =>
      this.testActionKeysOverrideSearch()
    );

    // Context Handling Tests
    await this.test("Context Handling", () => this.testContextHandling());
    await this.test("Context with Workflow ID", () =>
      this.testContextWithWorkflowId()
    );

    // Error Handling Tests
    await this.test("Invalid Action Key", () => this.testInvalidActionKey());
    await this.test("Empty Action Keys", () => this.testEmptyActionKeys());
    await this.test("Mixed Valid/Invalid Action Keys", () =>
      this.testMixedActionKeys()
    );

    // Prompt Analysis Tests
    await this.test("Prompt Analysis Integration", () =>
      this.testPromptAnalysis()
    );
    await this.test("Complex Prompt Handling", () => this.testComplexPrompt());

    // 5-mini Model Tests
    await this.test("5-mini Model - Simple Workflow", () =>
      this.test5MiniSimpleWorkflow()
    );
    await this.test("5-mini Model - Anime Portrait", () =>
      this.test5MiniAnimePortrait()
    );
    await this.test("5-mini Model - Sci-fi Scene", () =>
      this.test5MiniSciFiScene()
    );
    await this.test("5-mini Model - Landscape", () =>
      this.test5MiniLandscape()
    );
    await this.test("5-mini Model - Portrait", () => this.test5MiniPortrait());
    await this.test("5-mini Model - Edit to Use 5-mini", () =>
      this.test5MiniEditWorkflow()
    );
    await this.test("5-mini Model - Search 5-mini Workflows", () =>
      this.test5MiniSearchWorkflows()
    );

    await this.log("=".repeat(60));
    await this.log(
      `📊 Test Results: ${this.results.passed} passed, ${this.results.failed} failed`
    );

    if (this.results.errors.length > 0) {
      await this.log("❌ Errors:", "error");
      this.results.errors.forEach(({ test, error }) => {
        console.log(`  - ${test}: ${error}`);
      });
    }

    return this.results;
  }

  // Health and Basic Routes
  async testHealthCheck() {
    const response = await axios.get(`${BASE_URL}/health`);
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.status || response.data.status !== "healthy") {
      throw new Error("Health check did not return healthy status");
    }
  }

  async test404Handler() {
    try {
      await axios.get(`${BASE_URL}/nonexistent`);
      throw new Error("Expected 404 error");
    } catch (error) {
      if (error.response?.status !== 404) {
        throw new Error(`Expected 404, got ${error.response?.status}`);
      }
    }
  }

  // Workflow Management Routes
  async testListWorkflows() {
    const response = await axios.get(`${BASE_URL}/workflows`);
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (!Array.isArray(response.data.workflows)) {
      throw new Error("Response should contain workflows array");
    }
  }

  async testGetWorkflow() {
    // First, create a test workflow
    const createResponse = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a simple workflow with 5-mini model",
      actionKeys: ["CREATE"],
    });

    if (createResponse.data.result?.workflow?.id) {
      const workflowId = createResponse.data.result.workflow.id;
      const response = await axios.get(`${BASE_URL}/workflows/${workflowId}`);
      if (response.status !== 200)
        throw new Error(`Expected 200, got ${response.status}`);
      if (!response.data.workflow)
        throw new Error("Response should contain workflow data");
    }
  }

  async testGetNonExistentWorkflow() {
    try {
      await axios.get(`${BASE_URL}/workflows/nonexistent`);
      throw new Error("Expected 404 error");
    } catch (error) {
      if (error.response?.status !== 404) {
        throw new Error(`Expected 404, got ${error.response?.status}`);
      }
    }
  }

  // GPT Endpoint Tests
  async testGptBasic() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "List all workflows",
    });
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success)
      throw new Error("Response should indicate success");
    if (!response.data.result)
      throw new Error("Response should contain result");
  }

  async testGptWithContext() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a workflow for anime portraits",
      context: {
        model: "5-mini",
        style: "anime",
        resolution: "512x512",
      },
    });
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success)
      throw new Error("Response should indicate success");
  }

  async testGptWithActionKeys() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Show me all workflows",
      actionKeys: ["LIST"],
    });
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (response.data.result?.action !== "LIST") {
      throw new Error("Should use LIST action when specified");
    }
  }

  async testGptInvalidInput() {
    try {
      await axios.post(`${BASE_URL}/gpt`, {
        prompt: 123, // Invalid type
      });
      throw new Error("Expected 400 error for invalid input");
    } catch (error) {
      if (error.response?.status !== 400) {
        throw new Error(`Expected 400, got ${error.response?.status}`);
      }
    }
  }

  async testGptEmptyPrompt() {
    try {
      await axios.post(`${BASE_URL}/gpt`, {
        prompt: "",
      });
      throw new Error("Expected 400 error for empty prompt");
    } catch (error) {
      if (error.response?.status !== 400) {
        throw new Error(`Expected 400, got ${error.response?.status}`);
      }
    }
  }

  // Action Router Tests
  async testCreateAction() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt:
        "Create a workflow for generating sci-fi spaceships with 5-mini model",
      actionKeys: ["CREATE"],
    });
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (response.data.result?.action !== "CREATE") {
      throw new Error("Should use CREATE action");
    }
    if (!response.data.result?.workflow) {
      throw new Error("Should return created workflow");
    }
  }

  async testListAction() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Show me all available workflows",
      actionKeys: ["LIST"],
    });
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (response.data.result?.action !== "LIST") {
      throw new Error("Should use LIST action");
    }
    if (!Array.isArray(response.data.result?.workflows)) {
      throw new Error("Should return workflows array");
    }
  }

  async testSearchAction() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Search for workflows containing anime",
      actionKeys: ["SEARCH"],
    });
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (response.data.result?.action !== "SEARCH") {
      throw new Error("Should use SEARCH action");
    }
    if (!Array.isArray(response.data.result?.results)) {
      throw new Error("Should return search results array");
    }
  }

  async testEditAction() {
    // First create a workflow to edit
    const createResponse = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a simple test workflow",
      actionKeys: ["CREATE"],
    });

    if (createResponse.data.result?.workflow?.id) {
      const workflowId = createResponse.data.result.workflow.id;
      const response = await axios.post(`${BASE_URL}/gpt`, {
        prompt: `Edit the workflow ${workflowId} to use 5-mini model`,
        actionKeys: ["EDIT"],
        context: { workflowId },
      });
      if (response.status !== 200)
        throw new Error(`Expected 200, got ${response.status}`);
      if (response.data.result?.action !== "EDIT") {
        throw new Error("Should use EDIT action");
      }
    }
  }

  async testDeleteAction() {
    // First create a workflow to delete
    const createResponse = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a temporary workflow for deletion test",
      actionKeys: ["CREATE"],
    });

    if (createResponse.data.result?.workflow?.id) {
      const workflowId = createResponse.data.result.workflow.id;
      const response = await axios.post(`${BASE_URL}/gpt`, {
        prompt: `Delete the workflow ${workflowId}`,
        actionKeys: ["DELETE"],
        context: { workflowId },
      });
      if (response.status !== 200)
        throw new Error(`Expected 200, got ${response.status}`);
      if (response.data.result?.action !== "DELETE") {
        throw new Error("Should use DELETE action");
      }
    }
  }

  // Action Detection Tests
  async testCreateActionDetection() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a new workflow for generating images with 5-mini model",
    });
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success)
      throw new Error("Response should indicate success");
    const action = response.data.result?.action;
    if (action !== "CREATE") {
      throw new Error(`Expected CREATE action, got ${action}`);
    }
  }

  async testListActionDetection() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Show me all the workflows",
    });
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success)
      throw new Error("Response should indicate success");
    const action = response.data.result?.action;
    if (action !== "LIST") {
      throw new Error(`Expected LIST action, got ${action}`);
    }
  }

  async testSearchActionDetection() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Search for workflows containing anime",
    });
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success)
      throw new Error("Response should indicate success");
    const action = response.data.result?.action;
    if (action !== "SEARCH") {
      throw new Error(`Expected SEARCH action, got ${action}`);
    }
  }

  async testEditActionDetection() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Edit the workflow to use 5-mini model",
      context: { workflowId: "test_workflow" },
    });
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success)
      throw new Error("Response should indicate success");
    const action = response.data.result?.action;
    if (action !== "EDIT") {
      throw new Error(`Expected EDIT action, got ${action}`);
    }
  }

  async testDeleteActionDetection() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Delete the workflow",
      context: { workflowId: "test_workflow" },
    });
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success)
      throw new Error("Response should indicate success");
    const action = response.data.result?.action;
    if (action !== "DELETE") {
      throw new Error(`Expected DELETE action, got ${action}`);
    }
  }

  // Action Keys Override Tests
  async testActionKeysOverride() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Show me all workflows",
      actionKeys: ["CREATE"],
    });
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success)
      throw new Error("Response should indicate success");
    const action = response.data.result?.action;
    if (action !== "CREATE") {
      throw new Error(`Expected CREATE action from actionKeys, got ${action}`);
    }
  }

  async testActionKeysOverrideList() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a new workflow",
      actionKeys: ["LIST"],
    });
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success)
      throw new Error("Response should indicate success");
    const action = response.data.result?.action;
    if (action !== "LIST") {
      throw new Error(`Expected LIST action from actionKeys, got ${action}`);
    }
  }

  async testActionKeysOverrideSearch() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a workflow",
      actionKeys: ["SEARCH"],
    });
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success)
      throw new Error("Response should indicate success");
    const action = response.data.result?.action;
    if (action !== "SEARCH") {
      throw new Error(`Expected SEARCH action from actionKeys, got ${action}`);
    }
  }

  // Context Handling Tests
  async testContextHandling() {
    const context = {
      model: "5-mini",
      style: "anime",
      resolution: "512x512",
    };
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a workflow",
      context: context,
    });
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success)
      throw new Error("Response should indicate success");
    const analysis = response.data.result?.analysis;
    if (!analysis) {
      throw new Error("Response should contain analysis with context");
    }
  }

  async testContextWithWorkflowId() {
    const context = {
      workflowId: "test_workflow_123",
      model: "5-mini",
    };
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Edit the workflow",
      context: context,
    });
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success)
      throw new Error("Response should indicate success");
    const action = response.data.result?.action;
    if (action !== "EDIT") {
      throw new Error(
        `Expected EDIT action with workflowId context, got ${action}`
      );
    }
  }

  // Error Handling Tests
  async testInvalidActionKey() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "List workflows",
      actionKeys: ["INVALID_ACTION"],
    });
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success)
      throw new Error("Response should indicate success");
    const action = response.data.result?.action;
    if (!action) {
      throw new Error("Should have a fallback action");
    }
  }

  async testEmptyActionKeys() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Show me all workflows",
      actionKeys: [],
    });
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success)
      throw new Error("Response should indicate success");
    const action = response.data.result?.action;
    if (!action) {
      throw new Error("Should have an action from GPT analysis");
    }
  }

  async testMixedActionKeys() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "List workflows",
      actionKeys: ["INVALID", "LIST", "ANOTHER_INVALID"],
    });
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success)
      throw new Error("Response should indicate success");
    const action = response.data.result?.action;
    if (action !== "LIST") {
      throw new Error(
        `Expected LIST action from mixed actionKeys, got ${action}`
      );
    }
  }

  // Prompt Analysis Tests
  async testPromptAnalysis() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt:
        "Generate a workflow for creating anime portraits with 5-mini model and high quality settings",
    });
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success)
      throw new Error("Response should indicate success");
    const analysis = response.data.result?.analysis;
    if (!analysis) {
      throw new Error("Response should contain GPT analysis");
    }
    if (!analysis.action) {
      throw new Error("Analysis should contain suggested action");
    }
  }

  async testComplexPrompt() {
    const complexPrompt = `Create a comprehensive workflow for generating sci-fi spaceship scenes. 
    The workflow should use the 5-mini model, include multiple nodes for different aspects like 
    background generation, spaceship details, and post-processing. Make sure it has proper 
    connections and uses high-quality settings for the best output.`;
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: complexPrompt,
      context: {
        complexity: "high",
        model: "5-mini",
        genre: "sci-fi",
      },
    });
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success)
      throw new Error("Response should indicate success");
    const analysis = response.data.result?.analysis;
    if (!analysis) {
      throw new Error("Complex prompt should be analyzed");
    }
    if (!analysis.action) {
      throw new Error("Complex prompt analysis should suggest an action");
    }
  }

  // 5-mini Model Tests
  async test5MiniSimpleWorkflow() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a simple text-to-image workflow using the 5-mini model",
      actionKeys: ["CREATE"],
    });
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success)
      throw new Error("Response should indicate success");
    if (!response.data.result?.workflow)
      throw new Error("Should return created workflow");
    const workflowContent = response.data.result.workflow.content;
    const has5Mini = JSON.stringify(workflowContent)
      .toLowerCase()
      .includes("5-mini");
    if (!has5Mini) {
      throw new Error("Workflow should contain 5-mini model reference");
    }
  }

  async test5MiniAnimePortrait() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt:
        "Create an anime portrait generation workflow using 5-mini model with high quality settings",
      actionKeys: ["CREATE"],
      context: {
        style: "anime",
        model: "5-mini",
        quality: "high",
      },
    });
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success)
      throw new Error("Response should indicate success");
    if (!response.data.result?.workflow)
      throw new Error("Should return created workflow");
    const workflowContent = response.data.result.workflow.content;
    const has5Mini = JSON.stringify(workflowContent)
      .toLowerCase()
      .includes("5-mini");
    if (!has5Mini) {
      throw new Error("Workflow should contain 5-mini model reference");
    }
  }

  async test5MiniSciFiScene() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt:
        "Create a sci-fi spaceship scene workflow with 5-mini model, include spaceships, planets, and stars",
      actionKeys: ["CREATE"],
      context: {
        theme: "sci-fi",
        elements: ["spaceships", "planets", "stars"],
        model: "5-mini",
      },
    });
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success)
      throw new Error("Response should indicate success");
    if (!response.data.result?.workflow)
      throw new Error("Should return created workflow");
    const workflowContent = response.data.result.workflow.content;
    const has5Mini = JSON.stringify(workflowContent)
      .toLowerCase()
      .includes("5-mini");
    if (!has5Mini) {
      throw new Error("Workflow should contain 5-mini model reference");
    }
  }

  async test5MiniLandscape() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt:
        "Create a beautiful landscape generation workflow using 5-mini model with mountains, forests, and rivers",
      actionKeys: ["CREATE"],
      context: {
        type: "landscape",
        elements: ["mountains", "forests", "rivers"],
        model: "5-mini",
      },
    });
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success)
      throw new Error("Response should indicate success");
    if (!response.data.result?.workflow)
      throw new Error("Should return created workflow");
    const workflowContent = response.data.result.workflow.content;
    const has5Mini = JSON.stringify(workflowContent)
      .toLowerCase()
      .includes("5-mini");
    if (!has5Mini) {
      throw new Error("Workflow should contain 5-mini model reference");
    }
  }

  async test5MiniPortrait() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt:
        "Create a realistic portrait generation workflow using 5-mini model with professional lighting",
      actionKeys: ["CREATE"],
      context: {
        type: "portrait",
        style: "realistic",
        lighting: "professional",
        model: "5-mini",
      },
    });
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success)
      throw new Error("Response should indicate success");
    if (!response.data.result?.workflow)
      throw new Error("Should return created workflow");
    const workflowContent = response.data.result.workflow.content;
    const has5Mini = JSON.stringify(workflowContent)
      .toLowerCase()
      .includes("5-mini");
    if (!has5Mini) {
      throw new Error("Workflow should contain 5-mini model reference");
    }
  }

  async test5MiniEditWorkflow() {
    // First create a workflow without specifying model
    const createResponse = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a simple workflow for generating images",
      actionKeys: ["CREATE"],
    });

    if (createResponse.data.result?.workflow?.id) {
      const workflowId = createResponse.data.result.workflow.id;

      // Edit the workflow to use 5-mini model
      const editResponse = await axios.post(`${BASE_URL}/gpt`, {
        prompt: `Edit the workflow ${workflowId} to use the 5-mini model instead of any other model`,
        actionKeys: ["EDIT"],
        context: { workflowId },
      });

      if (editResponse.status !== 200)
        throw new Error(`Expected 200, got ${editResponse.status}`);
      if (!editResponse.data.success)
        throw new Error("Response should indicate success");
      if (editResponse.data.result?.action !== "EDIT") {
        throw new Error("Should use EDIT action");
      }

      // Check if the edited workflow contains 5-mini model
      const workflowContent = editResponse.data.result.workflow.content;
      const has5Mini = JSON.stringify(workflowContent)
        .toLowerCase()
        .includes("5-mini");

      if (!has5Mini) {
        throw new Error(
          "Edited workflow should contain 5-mini model reference"
        );
      }
    }
  }

  async test5MiniSearchWorkflows() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Search for workflows that use the 5-mini model",
      actionKeys: ["SEARCH"],
    });
    if (response.status !== 200)
      throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success)
      throw new Error("Response should indicate success");
    if (response.data.result?.action !== "SEARCH") {
      throw new Error("Should use SEARCH action");
    }
    if (!Array.isArray(response.data.result?.results)) {
      throw new Error("Should return search results array");
    }
  }
}

// Run the tests
async function main() {
  const tester = new ComprehensiveTester();

  try {
    // Check if server is running
    await axios.get(`${BASE_URL}/health`);
    await tester.log(
      "✅ Server is running, starting comprehensive tests...",
      "success"
    );
  } catch (error) {
    await tester.log(
      "❌ Server is not running. Please start the server first:",
      "error"
    );
    await tester.log("   node test-server.js", "info");
    process.exit(1);
  }

  const results = await tester.runAllTests();

  if (results.failed === 0) {
    await tester.log("🎉 All tests passed!", "success");
    process.exit(0);
  } else {
    await tester.log(`⚠️ ${results.failed} test(s) failed`, "warning");
    process.exit(1);
  }
}

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
  process.exit(1);
});

// Run the tests
main().catch((error) => {
  console.error("Test runner failed:", error);
  process.exit(1);
});
