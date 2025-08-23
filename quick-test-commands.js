const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

// Quick test functions for manual testing
async function testHealth() {
  try {
    const response = await axios.get(`${BASE_URL}/health`);
    console.log('✅ Health check passed:', response.data);
  } catch (error) {
    console.error('❌ Health check failed:', error.message);
  }
}

async function testListWorkflows() {
  try {
    const response = await axios.get(`${BASE_URL}/workflows`);
    console.log('✅ List workflows:', response.data);
  } catch (error) {
    console.error('❌ List workflows failed:', error.message);
  }
}

async function testCreateWorkflow() {
  try {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a simple workflow using 5-mini model for generating a cat",
      actionKeys: ["CREATE"]
    });
    console.log('✅ Create workflow:', response.data);
  } catch (error) {
    console.error('❌ Create workflow failed:', error.message);
  }
}

async function testListAction() {
  try {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Show me all workflows",
      actionKeys: ["LIST"]
    });
    console.log('✅ List action:', response.data);
  } catch (error) {
    console.error('❌ List action failed:', error.message);
  }
}

async function testSearchAction() {
  try {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Search for workflows with 5-mini",
      actionKeys: ["SEARCH"]
    });
    console.log('✅ Search action:', response.data);
  } catch (error) {
    console.error('❌ Search action failed:', error.message);
  }
}

async function testEditAction() {
  try {
    // First create a workflow
    const createResponse = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a test workflow",
      actionKeys: ["CREATE"]
    });
    
    if (createResponse.data.result?.workflow?.id) {
      const workflowId = createResponse.data.result.workflow.id;
      
      // Then edit it
      const editResponse = await axios.post(`${BASE_URL}/gpt`, {
        prompt: `Edit workflow ${workflowId} to use 5-mini model`,
        actionKeys: ["EDIT"],
        context: { workflowId }
      });
      console.log('✅ Edit action:', editResponse.data);
    }
  } catch (error) {
    console.error('❌ Edit action failed:', error.message);
  }
}

async function testDeleteAction() {
  try {
    // First create a workflow
    const createResponse = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a temporary workflow for deletion",
      actionKeys: ["CREATE"]
    });
    
    if (createResponse.data.result?.workflow?.id) {
      const workflowId = createResponse.data.result.workflow.id;
      
      // Then delete it
      const deleteResponse = await axios.post(`${BASE_URL}/gpt`, {
        prompt: `Delete workflow ${workflowId}`,
        actionKeys: ["DELETE"],
        context: { workflowId }
      });
      console.log('✅ Delete action:', deleteResponse.data);
    }
  } catch (error) {
    console.error('❌ Delete action failed:', error.message);
  }
}

async function testGptWithContext() {
  try {
    const response = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Create a workflow for anime portraits",
      context: {
        model: "5-mini",
        style: "anime",
        resolution: "512x512"
      }
    });
    console.log('✅ GPT with context:', response.data);
  } catch (error) {
    console.error('❌ GPT with context failed:', error.message);
  }
}

// Main function to run all quick tests
async function runQuickTests() {
  console.log('🚀 Running Quick Command Tests');
  console.log('='.repeat(50));
  
  await testHealth();
  await testListWorkflows();
  await testCreateWorkflow();
  await testListAction();
  await testSearchAction();
  await testEditAction();
  await testDeleteAction();
  await testGptWithContext();
  
  console.log('='.repeat(50));
  console.log('✅ Quick tests completed');
}

// Export functions for individual testing
module.exports = {
  testHealth,
  testListWorkflows,
  testCreateWorkflow,
  testListAction,
  testSearchAction,
  testEditAction,
  testDeleteAction,
  testGptWithContext,
  runQuickTests
};

// Run tests if this file is executed directly
if (require.main === module) {
  runQuickTests().catch(console.error);
}
