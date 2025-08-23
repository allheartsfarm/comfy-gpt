const axios = require("axios");

const BASE_URL = "http://localhost:3000";

async function testServer() {
  console.log("🧪 Testing ComfyGPT Server...\n");

  try {
    // Test 1: Health Check
    console.log("1. Testing health endpoint...");
    const healthResponse = await axios.get(`${BASE_URL}/health`);
    console.log("✅ Health check passed:", healthResponse.data);
    console.log("");

    // Test 2: List Workflows (should be empty initially)
    console.log("2. Testing workflows list...");
    const workflowsResponse = await axios.get(`${BASE_URL}/workflows`);
    console.log("✅ Workflows list:", workflowsResponse.data);
    console.log("");

    // Test 3: GPT endpoint with LIST action
    console.log("3. Testing GPT endpoint with LIST action...");
    const gptListResponse = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Show me all available workflows",
      actionKeys: ["LIST"],
    });
    console.log("✅ GPT LIST response:", gptListResponse.data);
    console.log("");

    console.log("🎉 All basic tests passed!");
    console.log("\n📝 Next steps:");
    console.log("1. Set your OPENAI_API_KEY in .env file");
    console.log("2. Test workflow creation with: npm run dev");
    console.log("3. Use the examples in examples/test-requests.js");
  } catch (error) {
    if (error.code === "ECONNREFUSED") {
      console.log("❌ Server is not running. Start it with: npm run dev");
    } else {
      console.log("❌ Test failed:", error.message);
      if (error.response) {
        console.log("Response data:", error.response.data);
      }
    }
  }
}

// Run the test
testServer();
