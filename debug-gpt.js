const axios = require("axios");

const BASE_URL = "http://localhost:3000";

async function debugGPT() {
  console.log("🔍 Debugging GPT Response...\n");

  try {
    // Test a simple prompt to see what GPT returns
    console.log("Testing GPT analysis with a simple prompt...");

    const response = await axios.post(
      `${BASE_URL}/gpt`,
      {
        prompt: "Create a simple workflow",
        actionKeys: ["CREATE"],
      },
      {
        timeout: 60000, // 60 second timeout
      }
    );

    console.log("✅ Response received!");
    console.log("Full response:", JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.log("❌ Error:", error.message);
    if (error.response) {
      console.log("Response status:", error.response.status);
      console.log("Response data:", error.response.data);
    }
  }
}

debugGPT();
