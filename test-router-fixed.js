const axios = require("axios");

const BASE_URL = "http://localhost:3000";

class RouterTester {
  constructor() {
    this.results = {
      passed: 0,
      failed: 0,
      errors: []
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
    await this.log("🚀 Starting ActionRouter Test Suite (Fixed)");
    await this.log("=".repeat(60));

    // Test Action Detection
    await this.test("Router - CREATE Action Detection", () => this.testCreateActionDetection());
    await this.test("Router - LIST Action Detection", () => this.testListActionDetection());
    await this.test("Router - SEARCH Action Detection", () => this.testSearchActionDetection());
    
    // Test Action Keys Override
    await this.test("Router - Action Keys Override CREATE", () => this.testActionKeysOverride());
    await this.test("Router - Action Keys Override LIST", () => this.testActionKeysOverrideList());
    await this.test("Router - Action Keys Override SEARCH", () => this.testActionKeysOverrideSearch());

    // Test Context Handling
    await this.test("Router - Context Handling", () => this.testContextHandling());
    
    // Test EDIT/DELETE with real workflows
    await this.test("Router - EDIT Action with Real Workflow", () => this.testEditActionWithRealWorkflow());
    await this.test("Router - DELETE Action with Real Workflow", () => this.testDeleteActionWithRealWorkflow());

    // Test Error Handling
    await this.test("Router - Invalid Action Key", () => this.testInvalidActionKey());
    await this.test("Router - Empty Action Keys", () => this.testEmptyActionKeys());
    await this.test("Router - Mixed Valid/Invalid Action Keys", () => this.testMixedActionKeys());

    // Test Prompt Analysis
    await this.test("Router - Prompt Analysis Integration", () => this.testPromptAnalysis());
    await this.test("Router - Complex Prompt Handling", () => this.testComplexPrompt());

    await this.log("=".repeat(60));
    await this.log(`📊 Router Test Results: ${this.results.passed} passed, ${this.results.failed} failed`);
    
    if (this.results.errors.length > 0) {
      await this.log("❌ Errors:", "error");
      this.results.errors.forEach(({ test, error }) => {
        console.log(`  - ${test}: ${error}`);
      });
    }

    return this.results;
  }

  // Action Detection Tests
  async testCreateActionDetection() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a new workflow for generating images with 5-mini model"
    });

    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success) throw new Error("Response should indicate success");
    
    // Check if the router correctly detected CREATE action
    const action = response.data.result?.action;
    if (action !== "CREATE") {
      throw new Error(`Expected CREATE action, got ${action}`);
    }
    
    // Store the created workflow for later tests
    if (response.data.result?.workflow?.id) {
      this.createdWorkflows.push(response.data.result.workflow.id);
    }
  }

  async testListActionDetection() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Show me all the workflows"
    });

    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success) throw new Error("Response should indicate success");
    
    // Check if the router correctly detected LIST action
    const action = response.data.result?.action;
    if (action !== "LIST") {
      throw new Error(`Expected LIST action, got ${action}`);
    }
  }

  async testSearchActionDetection() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Search for workflows containing anime"
    });

    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success) throw new Error("Response should indicate success");
    
    // Check if the router correctly detected SEARCH action
    const action = response.data.result?.action;
    if (action !== "SEARCH") {
      throw new Error(`Expected SEARCH action, got ${action}`);
    }
  }

  // Action Keys Override Tests
  async testActionKeysOverride() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Show me all workflows", // This would normally trigger LIST
      actionKeys: ["CREATE"] // But we're forcing CREATE
    });

    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success) throw new Error("Response should indicate success");
    
    // Check if the router used the specified action key
    const action = response.data.result?.action;
    if (action !== "CREATE") {
      throw new Error(`Expected CREATE action from actionKeys, got ${action}`);
    }
  }

  async testActionKeysOverrideList() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a new workflow", // This would normally trigger CREATE
      actionKeys: ["LIST"] // But we're forcing LIST
    });

    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success) throw new Error("Response should indicate success");
    
    // Check if the router used the specified action key
    const action = response.data.result?.action;
    if (action !== "LIST") {
      throw new Error(`Expected LIST action from actionKeys, got ${action}`);
    }
  }

  async testActionKeysOverrideSearch() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a workflow", // This would normally trigger CREATE
      actionKeys: ["SEARCH"] // But we're forcing SEARCH
    });

    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success) throw new Error("Response should indicate success");
    
    // Check if the router used the specified action key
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
      resolution: "512x512"
    };

    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a workflow",
      context: context
    });

    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success) throw new Error("Response should indicate success");
    
    // Check if context was passed through
    const analysis = response.data.result?.analysis;
    if (!analysis) {
      throw new Error("Response should contain analysis with context");
    }
  }

  // EDIT/DELETE Tests with Real Workflows
  async testEditActionWithRealWorkflow() {
    // First create a workflow to edit
    const createResponse = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a test workflow for editing",
      actionKeys: ["CREATE"]
    });

    if (createResponse.data.result?.workflow?.id) {
      const workflowId = createResponse.data.result.workflow.id;
      
      // Then edit it
      const editResponse = await axios.post(`${BASE_URL}/gpt`, {
        prompt: `Edit the workflow ${workflowId} to use 5-mini model`,
        actionKeys: ["EDIT"],
        context: { workflowId }
      });

      if (editResponse.status !== 200) throw new Error(`Expected 200, got ${editResponse.status}`);
      if (!editResponse.data.success) throw new Error("Response should indicate success");
      if (editResponse.data.result?.action !== "EDIT") {
        throw new Error("Should use EDIT action");
      }
      
      // Check if the edited workflow contains 5-mini model
      const workflowContent = editResponse.data.result.workflow.content;
      const has5Mini = JSON.stringify(workflowContent).toLowerCase().includes("5-mini");
      
      if (!has5Mini) {
        throw new Error("Edited workflow should contain 5-mini model reference");
      }
    }
  }

  async testDeleteActionWithRealWorkflow() {
    // First create a workflow to delete
    const createResponse = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a temporary workflow for deletion",
      actionKeys: ["CREATE"]
    });

    if (createResponse.data.result?.workflow?.id) {
      const workflowId = createResponse.data.result.workflow.id;
      
      // Then delete it
      const deleteResponse = await axios.post(`${BASE_URL}/gpt`, {
        prompt: `Delete the workflow ${workflowId}`,
        actionKeys: ["DELETE"],
        context: { workflowId }
      });

      if (deleteResponse.status !== 200) throw new Error(`Expected 200, got ${deleteResponse.status}`);
      if (!deleteResponse.data.success) throw new Error("Response should indicate success");
      if (deleteResponse.data.result?.action !== "DELETE") {
        throw new Error("Should use DELETE action");
      }
    }
  }

  // Error Handling Tests
  async testInvalidActionKey() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "List workflows", // This should trigger LIST
      actionKeys: ["INVALID_ACTION"]
    });

    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success) throw new Error("Response should indicate success");
    
    // Should fall back to GPT analysis (which should detect LIST)
    const action = response.data.result?.action;
    if (!action) {
      throw new Error("Should have a fallback action");
    }
  }

  async testEmptyActionKeys() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Show me all workflows",
      actionKeys: []
    });

    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success) throw new Error("Response should indicate success");
    
    // Should use GPT analysis
    const action = response.data.result?.action;
    if (!action) {
      throw new Error("Should have an action from GPT analysis");
    }
  }

  async testMixedActionKeys() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "List workflows",
      actionKeys: ["INVALID", "LIST", "ANOTHER_INVALID"]
    });

    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success) throw new Error("Response should indicate success");
    
    // Should use the first valid action key (LIST)
    const action = response.data.result?.action;
    if (action !== "LIST") {
      throw new Error(`Expected LIST action from mixed actionKeys, got ${action}`);
    }
  }

  // Prompt Analysis Tests
  async testPromptAnalysis() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Generate a workflow for creating anime portraits with 5-mini model and high quality settings"
    });

    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success) throw new Error("Response should indicate success");
    
    // Check if analysis was performed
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
        genre: "sci-fi"
      }
    });

    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success) throw new Error("Response should indicate success");
    
    // Check if complex prompt was handled
    const analysis = response.data.result?.analysis;
    if (!analysis) {
      throw new Error("Complex prompt should be analyzed");
    }
    
    if (!analysis.action) {
      throw new Error("Complex prompt analysis should suggest an action");
    }
  }
}

// Run the tests
async function main() {
  const tester = new RouterTester();
  
  try {
    // Check if server is running
    await axios.get(`${BASE_URL}/health`);
    await tester.log("✅ Server is running, starting router tests...", "success");
  } catch (error) {
    await tester.log("❌ Server is not running. Please start the server first:", "error");
    await tester.log("   node test-server.js", "info");
    process.exit(1);
  }

  const results = await tester.runAllTests();
  
  if (results.failed === 0) {
    await tester.log("🎉 All router tests passed!", "success");
    process.exit(0);
  } else {
    await tester.log(`⚠️ ${results.failed} router test(s) failed`, "warning");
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
  console.error("Router test runner failed:", error);
  process.exit(1);
});
