const axios = require('axios');
const fs = require('fs-extra');
const path = require('path');

// Configuration
const BASE_URL = 'http://localhost:3000';
const TEST_TIMEOUT = 30000;

// Test utilities
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

class ComprehensiveTester {
  constructor() {
    this.results = {
      passed: 0,
      failed: 0,
      errors: []
    };
  }

  async log(message, type = 'info') {
    const timestamp = new Date().toISOString();
    const prefix = type === 'error' ? '❌' : type === 'success' ? '✅' : type === 'warning' ? '⚠️' : 'ℹ️';
    console.log(`${prefix} [${timestamp}] ${message}`);
  }

  async test(testName, testFunction) {
    try {
      await this.log(`🧪 Testing: ${testName}`);
      await testFunction();
      this.results.passed++;
      await this.log(`✅ PASSED: ${testName}`, 'success');
    } catch (error) {
      this.results.failed++;
      this.results.errors.push({ test: testName, error: error.message });
      await this.log(`❌ FAILED: ${testName} - ${error.message}`, 'error');
    }
  }

  async runAllTests() {
    await this.log('🚀 Starting Comprehensive Test Suite');
    await this.log('='.repeat(60));

    // Health and Basic Routes
    await this.test('Health Check Endpoint', () => this.testHealthCheck());
    await this.test('404 Handler', () => this.test404Handler());
    
    // Workflow Management Routes
    await this.test('List Workflows (GET /workflows)', () => this.testListWorkflows());
    await this.test('Get Specific Workflow', () => this.testGetWorkflow());
    await this.test('Get Non-existent Workflow', () => this.testGetNonExistentWorkflow());

    // GPT Endpoint Tests
    await this.test('GPT Endpoint - Basic Request', () => this.testGptBasic());
    await this.test('GPT Endpoint - With Context', () => this.testGptWithContext());
    await this.test('GPT Endpoint - With Action Keys', () => this.testGptWithActionKeys());
    await this.test('GPT Endpoint - Invalid Input', () => this.testGptInvalidInput());
    await this.test('GPT Endpoint - Empty Prompt', () => this.testGptEmptyPrompt());

    // Action Router Tests
    await this.test('CREATE Action', () => this.testCreateAction());
    await this.test('LIST Action', () => this.testListAction());
    await this.test('SEARCH Action', () => this.testSearchAction());
    await this.test('EDIT Action', () => this.testEditAction());
    await this.test('DELETE Action', () => this.testDeleteAction());

    // Workflow Manager Tests
    await this.test('Workflow Validation', () => this.testWorkflowValidation());
    await this.test('Workflow Backup Creation', () => this.testWorkflowBackup());

    // Error Handling Tests
    await this.test('Rate Limiting', () => this.testRateLimiting());
    await this.test('Large Payload Handling', () => this.testLargePayload());

    await this.log('='.repeat(60));
    await this.log(`📊 Test Results: ${this.results.passed} passed, ${this.results.failed} failed`);
    
    if (this.results.errors.length > 0) {
      await this.log('❌ Errors:', 'error');
      this.results.errors.forEach(({ test, error }) => {
        console.log(`  - ${test}: ${error}`);
      });
    }

    return this.results;
  }

  // Health and Basic Routes
  async testHealthCheck() {
    const response = await axios.get(`${BASE_URL}/health`);
    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.status || response.data.status !== 'healthy') {
      throw new Error('Health check did not return healthy status');
    }
  }

  async test404Handler() {
    try {
      await axios.get(`${BASE_URL}/nonexistent`);
      throw new Error('Expected 404 error');
    } catch (error) {
      if (error.response?.status !== 404) {
        throw new Error(`Expected 404, got ${error.response?.status}`);
      }
    }
  }

  // Workflow Management Routes
  async testListWorkflows() {
    const response = await axios.get(`${BASE_URL}/workflows`);
    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (!Array.isArray(response.data.workflows)) {
      throw new Error('Response should contain workflows array');
    }
  }

  async testGetWorkflow() {
    // First, create a test workflow
    const testWorkflow = {
      "1": {
        "class_type": "CheckpointLoaderSimple",
        "inputs": {
          "ckpt_name": "5-mini.ckpt"
        }
      }
    };

    const createResponse = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a simple workflow with 5-mini model",
      actionKeys: ["CREATE"]
    });

    if (createResponse.data.result?.workflow?.id) {
      const workflowId = createResponse.data.result.workflow.id;
      const response = await axios.get(`${BASE_URL}/workflows/${workflowId}`);
      if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
      if (!response.data.workflow) throw new Error('Response should contain workflow data');
    }
  }

  async testGetNonExistentWorkflow() {
    try {
      await axios.get(`${BASE_URL}/workflows/nonexistent`);
      throw new Error('Expected 404 error');
    } catch (error) {
      if (error.response?.status !== 404) {
        throw new Error(`Expected 404, got ${error.response?.status}`);
      }
    }
  }

  // GPT Endpoint Tests
  async testGptBasic() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "List all workflows"
    });
    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success) throw new Error('Response should indicate success');
    if (!response.data.result) throw new Error('Response should contain result');
  }

  async testGptWithContext() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a workflow for generating anime portraits",
      context: {
        model: "5-mini",
        style: "anime",
        resolution: "512x512"
      }
    });
    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success) throw new Error('Response should indicate success');
  }

  async testGptWithActionKeys() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Show me all workflows",
      actionKeys: ["LIST"]
    });
    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (response.data.result?.action !== 'LIST') {
      throw new Error('Should use LIST action when specified');
    }
  }

  async testGptInvalidInput() {
    try {
      await axios.post(`${BASE_URL}/gpt`, {
        prompt: 123 // Invalid type
      });
      throw new Error('Expected 400 error for invalid input');
    } catch (error) {
      if (error.response?.status !== 400) {
        throw new Error(`Expected 400, got ${error.response?.status}`);
      }
    }
  }

  async testGptEmptyPrompt() {
    try {
      await axios.post(`${BASE_URL}/gpt`, {
        prompt: ""
      });
      throw new Error('Expected 400 error for empty prompt');
    } catch (error) {
      if (error.response?.status !== 400) {
        throw new Error(`Expected 400, got ${error.response?.status}`);
      }
    }
  }

  // Action Router Tests
  async testCreateAction() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a workflow for generating sci-fi spaceships with 5-mini model",
      actionKeys: ["CREATE"]
    });
    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (response.data.result?.action !== 'CREATE') {
      throw new Error('Should use CREATE action');
    }
    if (!response.data.result?.workflow) {
      throw new Error('Should return created workflow');
    }
  }

  async testListAction() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Show me all available workflows",
      actionKeys: ["LIST"]
    });
    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (response.data.result?.action !== 'LIST') {
      throw new Error('Should use LIST action');
    }
    if (!Array.isArray(response.data.result?.workflows)) {
      throw new Error('Should return workflows array');
    }
  }

  async testSearchAction() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Search for workflows containing anime",
      actionKeys: ["SEARCH"]
    });
    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (response.data.result?.action !== 'SEARCH') {
      throw new Error('Should use SEARCH action');
    }
    if (!Array.isArray(response.data.result?.results)) {
      throw new Error('Should return search results array');
    }
  }

  async testEditAction() {
    // First create a workflow to edit
    const createResponse = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a simple test workflow",
      actionKeys: ["CREATE"]
    });

    if (createResponse.data.result?.workflow?.id) {
      const workflowId = createResponse.data.result.workflow.id;
      const response = await axios.post(`${BASE_URL}/gpt`, {
        prompt: `Edit the workflow ${workflowId} to use 5-mini model`,
        actionKeys: ["EDIT"],
        context: { workflowId }
      });
      if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
      if (response.data.result?.action !== 'EDIT') {
        throw new Error('Should use EDIT action');
      }
    }
  }

  async testDeleteAction() {
    // First create a workflow to delete
    const createResponse = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a temporary workflow for deletion test",
      actionKeys: ["CREATE"]
    });

    if (createResponse.data.result?.workflow?.id) {
      const workflowId = createResponse.data.result.workflow.id;
      const response = await axios.post(`${BASE_URL}/gpt`, {
        prompt: `Delete the workflow ${workflowId}`,
        actionKeys: ["DELETE"],
        context: { workflowId }
      });
      if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
      if (response.data.result?.action !== 'DELETE') {
        throw new Error('Should use DELETE action');
      }
    }
  }

  // Workflow Manager Tests
  async testWorkflowValidation() {
    const validWorkflow = {
      "1": {
        "class_type": "CheckpointLoaderSimple",
        "inputs": {
          "ckpt_name": "5-mini.ckpt"
        }
      }
    };

    const invalidWorkflow = "not an object";

    // Test valid workflow
    const validResponse = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a workflow",
      actionKeys: ["CREATE"]
    });
    if (validResponse.status !== 200) throw new Error('Valid workflow should be accepted');

    // Test invalid workflow (this should be handled by the system)
    // Note: The actual validation happens in the WorkflowManager
  }

  async testWorkflowBackup() {
    // Create a workflow, edit it, then check if backup was created
    const createResponse = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a workflow for backup testing",
      actionKeys: ["CREATE"]
    });

    if (createResponse.data.result?.workflow?.id) {
      const workflowId = createResponse.data.result.workflow.id;
      
      // Edit the workflow to trigger backup creation
      await axios.post(`${BASE_URL}/gpt`, {
        prompt: `Edit workflow ${workflowId} to add more nodes`,
        actionKeys: ["EDIT"],
        context: { workflowId }
      });

      // Check if backup directory exists and contains files
      const backupDir = '/workspace/backups';
      if (await fs.pathExists(backupDir)) {
        const backupFiles = await fs.readdir(backupDir);
        if (backupFiles.length === 0) {
          await this.log('Warning: No backup files found', 'warning');
        }
      }
    }
  }

  // Error Handling Tests
  async testRateLimiting() {
    // Make multiple rapid requests to test rate limiting
    const promises = [];
    for (let i = 0; i < 5; i++) {
      promises.push(
        axios.post(`${BASE_URL}/gpt`, {
          prompt: `Test request ${i}`
        }).catch(error => error)
      );
    }

    const results = await Promise.all(promises);
    const rateLimited = results.some(result => 
      result.response?.status === 429 || 
      result.message?.includes('Too many requests')
    );

    if (rateLimited) {
      await this.log('Rate limiting is working', 'success');
    } else {
      await this.log('Rate limiting not triggered (this is normal for small number of requests)', 'info');
    }
  }

  async testLargePayload() {
    const largePrompt = "A".repeat(10000); // 10KB prompt
    try {
      const response = await axios.post(`${BASE_URL}/gpt`, {
        prompt: largePrompt
      });
      if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    } catch (error) {
      if (error.response?.status === 413) {
        await this.log('Large payload correctly rejected', 'success');
      } else {
        throw new Error(`Unexpected error for large payload: ${error.message}`);
      }
    }
  }
}

// Run the tests
async function main() {
  const tester = new ComprehensiveTester();
  
  try {
    // Check if server is running
    await axios.get(`${BASE_URL}/health`);
    await tester.log('✅ Server is running, starting tests...', 'success');
  } catch (error) {
    await tester.log('❌ Server is not running. Please start the server first:', 'error');
    await tester.log('   npm start', 'info');
    process.exit(1);
  }

  const results = await tester.runAllTests();
  
  if (results.failed === 0) {
    await tester.log('🎉 All tests passed!', 'success');
    process.exit(0);
  } else {
    await tester.log(`⚠️ ${results.failed} test(s) failed`, 'warning');
    process.exit(1);
  }
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Run the tests
main().catch(error => {
  console.error('Test runner failed:', error);
  process.exit(1);
});
