// Example test requests for the ComfyGPT server
// Run these with curl or use them as reference for your own testing

const BASE_URL = "http://localhost:3000";

// Test 1: Health Check
console.log("=== Test 1: Health Check ===");
console.log(`curl -X GET ${BASE_URL}/health`);
console.log("");

// Test 2: List Workflows
console.log("=== Test 2: List Workflows ===");
console.log(`curl -X GET ${BASE_URL}/workflows`);
console.log("");

// Test 3: Create a Workflow
console.log("=== Test 3: Create a Workflow ===");
console.log(`curl -X POST ${BASE_URL}/gpt \\
  -H "Content-Type: application/json" \\
  -d '{
    "prompt": "Create a workflow for generating realistic portraits with stable diffusion"
  }'`);
console.log("");

// Test 4: Create Anime Workflow
console.log("=== Test 4: Create Anime Workflow ===");
console.log(`curl -X POST ${BASE_URL}/gpt \\
  -H "Content-Type: application/json" \\
  -d '{
    "prompt": "Create a workflow for generating anime-style portraits with KSampler and VAE"
  }'`);
console.log("");

// Test 5: Edit a Workflow
console.log("=== Test 5: Edit a Workflow ===");
console.log(`curl -X POST ${BASE_URL}/gpt \\
  -H "Content-Type: application/json" \\
  -d '{
    "prompt": "Add a CLIPLoader node to the workflow",
    "context": {
      "workflowId": "realistic_portraits"
    }
  }'`);
console.log("");

// Test 6: Search Workflows
console.log("=== Test 6: Search Workflows ===");
console.log(`curl -X POST ${BASE_URL}/gpt \\
  -H "Content-Type: application/json" \\
  -d '{
    "prompt": "Find workflows that use KSampler"
  }'`);
console.log("");

// Test 7: List with Action Key
console.log("=== Test 7: List with Action Key ===");
console.log(`curl -X POST ${BASE_URL}/gpt \\
  -H "Content-Type: application/json" \\
  -d '{
    "prompt": "Show me all workflows",
    "actionKeys": ["LIST"]
  }'`);
console.log("");

// Test 8: Create with Specific Parameters
console.log("=== Test 8: Create with Specific Parameters ===");
console.log(`curl -X POST ${BASE_URL}/gpt \\
  -H "Content-Type: application/json" \\
  -d '{
    "prompt": "Create a workflow for landscape generation",
    "context": {
      "parameters": {
        "model": "stable-diffusion-v1-5",
        "steps": 20,
        "cfg": 7.5
      }
    }
  }'`);
console.log("");

// Test 9: Delete a Workflow
console.log("=== Test 9: Delete a Workflow ===");
console.log(`curl -X POST ${BASE_URL}/gpt \\
  -H "Content-Type: application/json" \\
  -d '{
    "prompt": "Delete the test workflow",
    "context": {
      "workflowId": "test_workflow"
    }
  }'`);
console.log("");

// Test 10: Complex Workflow Creation
console.log("=== Test 10: Complex Workflow Creation ===");
console.log(`curl -X POST ${BASE_URL}/gpt \\
  -H "Content-Type: application/json" \\
  -d '{
    "prompt": "Create a workflow for upscaling images with ESRGAN, including a LoadImage node, ESRGAN node, and SaveImage node"
  }'`);
console.log("");

// JavaScript fetch examples
console.log("=== JavaScript Fetch Examples ===");
console.log(`
// Health check
fetch('${BASE_URL}/health')
  .then(response => response.json())
  .then(data => console.log(data));

// Create workflow
fetch('${BASE_URL}/gpt', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    prompt: 'Create a workflow for generating realistic portraits'
  })
})
.then(response => response.json())
.then(data => console.log(data));
`);
