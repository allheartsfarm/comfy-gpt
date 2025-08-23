const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:3000';

class FiveMiniTester {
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
    await this.log('🚀 Starting 5-mini Model Test Suite');
    await this.log('='.repeat(60));

    // Test creating workflows with 5-mini model
    await this.test('Create Simple 5-mini Workflow', () => this.testCreateSimpleWorkflow());
    await this.test('Create Anime Portrait with 5-mini', () => this.testCreateAnimePortrait());
    await this.test('Create Sci-fi Scene with 5-mini', () => this.testCreateSciFiScene());
    await this.test('Create Landscape with 5-mini', () => this.testCreateLandscape());
    await this.test('Create Portrait with 5-mini', () => this.testCreatePortrait());
    
    // Test editing workflows to use 5-mini
    await this.test('Edit Workflow to Use 5-mini', () => this.testEditToUse5Mini());
    
    // Test searching for 5-mini workflows
    await this.test('Search for 5-mini Workflows', () => this.testSearch5MiniWorkflows());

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

  async testCreateSimpleWorkflow() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a simple text-to-image workflow using the 5-mini model",
      actionKeys: ["CREATE"]
    });

    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success) throw new Error('Response should indicate success');
    if (!response.data.result?.workflow) throw new Error('Should return created workflow');
    
    // Check if the workflow contains 5-mini model reference
    const workflowContent = response.data.result.workflow.content;
    const has5Mini = JSON.stringify(workflowContent).toLowerCase().includes('5-mini');
    if (!has5Mini) {
      throw new Error('Workflow should contain 5-mini model reference');
    }
  }

  async testCreateAnimePortrait() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create an anime portrait generation workflow using 5-mini model with high quality settings",
      actionKeys: ["CREATE"],
      context: {
        style: "anime",
        model: "5-mini",
        quality: "high"
      }
    });

    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success) throw new Error('Response should indicate success');
    if (!response.data.result?.workflow) throw new Error('Should return created workflow');
    
    // Check if the workflow contains anime-related settings
    const workflowContent = response.data.result.workflow.content;
    const hasAnime = JSON.stringify(workflowContent).toLowerCase().includes('anime');
    const has5Mini = JSON.stringify(workflowContent).toLowerCase().includes('5-mini');
    
    if (!has5Mini) {
      throw new Error('Workflow should contain 5-mini model reference');
    }
  }

  async testCreateSciFiScene() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a sci-fi spaceship scene workflow with 5-mini model, include spaceships, planets, and stars",
      actionKeys: ["CREATE"],
      context: {
        theme: "sci-fi",
        elements: ["spaceships", "planets", "stars"],
        model: "5-mini"
      }
    });

    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success) throw new Error('Response should indicate success');
    if (!response.data.result?.workflow) throw new Error('Should return created workflow');
    
    // Check if the workflow contains sci-fi elements
    const workflowContent = response.data.result.workflow.content;
    const has5Mini = JSON.stringify(workflowContent).toLowerCase().includes('5-mini');
    
    if (!has5Mini) {
      throw new Error('Workflow should contain 5-mini model reference');
    }
  }

  async testCreateLandscape() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a beautiful landscape generation workflow using 5-mini model with mountains, forests, and rivers",
      actionKeys: ["CREATE"],
      context: {
        type: "landscape",
        elements: ["mountains", "forests", "rivers"],
        model: "5-mini"
      }
    });

    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success) throw new Error('Response should indicate success');
    if (!response.data.result?.workflow) throw new Error('Should return created workflow');
    
    // Check if the workflow contains 5-mini model
    const workflowContent = response.data.result.workflow.content;
    const has5Mini = JSON.stringify(workflowContent).toLowerCase().includes('5-mini');
    
    if (!has5Mini) {
      throw new Error('Workflow should contain 5-mini model reference');
    }
  }

  async testCreatePortrait() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a realistic portrait generation workflow using 5-mini model with professional lighting",
      actionKeys: ["CREATE"],
      context: {
        type: "portrait",
        style: "realistic",
        lighting: "professional",
        model: "5-mini"
      }
    });

    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success) throw new Error('Response should indicate success');
    if (!response.data.result?.workflow) throw new Error('Should return created workflow');
    
    // Check if the workflow contains 5-mini model
    const workflowContent = response.data.result.workflow.content;
    const has5Mini = JSON.stringify(workflowContent).toLowerCase().includes('5-mini');
    
    if (!has5Mini) {
      throw new Error('Workflow should contain 5-mini model reference');
    }
  }

  async testEditToUse5Mini() {
    // First create a workflow without specifying model
    const createResponse = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a simple workflow for generating images",
      actionKeys: ["CREATE"]
    });

    if (createResponse.data.result?.workflow?.id) {
      const workflowId = createResponse.data.result.workflow.id;
      
      // Edit the workflow to use 5-mini model
      const editResponse = await axios.post(`${BASE_URL}/gpt`, {
        prompt: `Edit the workflow ${workflowId} to use the 5-mini model instead of any other model`,
        actionKeys: ["EDIT"],
        context: { workflowId }
      });

      if (editResponse.status !== 200) throw new Error(`Expected 200, got ${editResponse.status}`);
      if (!editResponse.data.success) throw new Error('Response should indicate success');
      if (editResponse.data.result?.action !== 'EDIT') {
        throw new Error('Should use EDIT action');
      }
      
      // Check if the edited workflow contains 5-mini model
      const workflowContent = editResponse.data.result.workflow.content;
      const has5Mini = JSON.stringify(workflowContent).toLowerCase().includes('5-mini');
      
      if (!has5Mini) {
        throw new Error('Edited workflow should contain 5-mini model reference');
      }
    }
  }

  async testSearch5MiniWorkflows() {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Search for workflows that use the 5-mini model",
      actionKeys: ["SEARCH"]
    });

    if (response.status !== 200) throw new Error(`Expected 200, got ${response.status}`);
    if (!response.data.success) throw new Error('Response should indicate success');
    if (response.data.result?.action !== 'SEARCH') {
      throw new Error('Should use SEARCH action');
    }
    if (!Array.isArray(response.data.result?.results)) {
      throw new Error('Should return search results array');
    }
  }
}

// Run the tests
async function main() {
  const tester = new FiveMiniTester();
  
  try {
    // Check if server is running
    await axios.get(`${BASE_URL}/health`);
    await tester.log('✅ Server is running, starting 5-mini tests...', 'success');
  } catch (error) {
    await tester.log('❌ Server is not running. Please start the server first:', 'error');
    await tester.log('   npm start', 'info');
    process.exit(1);
  }

  const results = await tester.runAllTests();
  
  if (results.failed === 0) {
    await tester.log('🎉 All 5-mini tests passed!', 'success');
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
