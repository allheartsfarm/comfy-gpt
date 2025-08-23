const axios = require("axios");

const BASE_URL = "http://localhost:3000";

async function testGPT() {
  console.log("🧪 Testing GPT Functionality...\n");

  try {
    // 1. Check if GPT is initialized
    console.log("1️⃣ Checking GPT initialization...");
    const health = await axios.get(`${BASE_URL}/health`);
    const gptReady = health.data.services.gpt;

    if (!gptReady) {
      console.log("❌ GPT is not initialized!");
      console.log("📝 To fix this:");
      console.log(
        "   1. Get your OpenAI API key from: https://platform.openai.com/api-keys"
      );
      console.log(
        "   2. Edit .env file and replace 'your_openai_api_key_here' with your actual key"
      );
      console.log("   3. Restart the server: npm run dev");
      return;
    }

    console.log("✅ GPT is properly initialized!");
    console.log("");

    // 2. Test workflow creation
    console.log("2️⃣ Testing workflow creation...");
    const createResponse = await axios.post(`${BASE_URL}/gpt`, {
      prompt:
        "Create a simple workflow for generating a 512x512 image with stable diffusion",
    });

    console.log("✅ Workflow creation successful!");
    console.log(`📄 Created: ${createResponse.data.result.workflow.name}`);
    console.log(`🔧 Action: ${createResponse.data.result.action}`);
    console.log("");

    // 3. Test workflow listing
    console.log("3️⃣ Testing workflow listing...");
    const listResponse = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Show me all workflows",
      actionKeys: ["LIST"],
    });

    console.log("✅ Workflow listing successful!");
    console.log(`📊 Found ${listResponse.data.result.count} workflow(s)`);
    console.log("");

    // 4. Test workflow search
    console.log("4️⃣ Testing workflow search...");
    const searchResponse = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Find workflows with KSampler",
    });

    console.log("✅ Workflow search successful!");
    console.log(
      `🔍 Found ${searchResponse.data.result.count} matching workflow(s)`
    );
    console.log("");

    console.log("🎉 All GPT tests passed! The server is fully functional.");
    console.log(
      "📚 You can now use natural language to manage ComfyUI workflows!"
    );
  } catch (error) {
    if (error.code === "ECONNREFUSED") {
      console.log("❌ Server is not running. Start it with: npm run dev");
    } else if (
      error.response?.status === 500 &&
      error.response?.data?.message?.includes(
        "GPT Manager is not properly initialized"
      )
    ) {
      console.log("❌ GPT Manager is not properly initialized!");
      console.log("📝 To fix this:");
      console.log(
        "   1. Get your OpenAI API key from: https://platform.openai.com/api-keys"
      );
      console.log(
        "   2. Edit .env file and replace 'your_openai_api_key_here' with your actual key"
      );
      console.log("   3. Restart the server: npm run dev");
    } else {
      console.log("❌ Test failed:", error.message);
      if (error.response) {
        console.log("Response data:", error.response.data);
      }
    }
  }
}

// Run the test
testGPT();
