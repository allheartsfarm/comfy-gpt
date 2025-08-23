const axios = require("axios");

const BASE_URL = "http://localhost:3000";

async function runDemo() {
  console.log("🎬 ComfyGPT Server Demo\n");
  console.log("This demo shows the capabilities of the ComfyGPT server.\n");

  try {
    // 1. Health Check
    console.log("1️⃣ Health Check");
    const health = await axios.get(`${BASE_URL}/health`);
    console.log(`   Status: ${health.data.status}`);
    console.log(
      `   GPT Service: ${
        health.data.services.gpt ? "✅ Ready" : "⚠️ Not configured"
      }`
    );
    console.log(
      `   Workflow Service: ${
        health.data.services.workflow ? "✅ Ready" : "❌ Error"
      }`
    );
    console.log("");

    // 2. List Current Workflows
    console.log("2️⃣ Current Workflows");
    const workflows = await axios.get(`${BASE_URL}/workflows`);
    console.log(`   Found ${workflows.data.workflows.length} workflow(s):`);
    workflows.data.workflows.forEach((wf) => {
      console.log(`   📄 ${wf.name} (${wf.nodeCount} nodes, ${wf.size} bytes)`);
    });
    console.log("");

    // 3. Show API Endpoints
    console.log("3️⃣ Available API Endpoints");
    console.log("   POST /gpt - Main GPT-powered workflow management");
    console.log("   GET  /health - Health check");
    console.log("   GET  /workflows - List all workflows");
    console.log("   GET  /workflows/:id - Get specific workflow");
    console.log("");

    // 4. Example Usage
    console.log("4️⃣ Example Usage Commands");
    console.log("   # Create a new workflow");
    console.log("   curl -X POST http://localhost:3000/gpt \\");
    console.log('     -H "Content-Type: application/json" \\');
    console.log(
      '     -d \'{"prompt": "Create a workflow for generating anime portraits"}\''
    );
    console.log("");
    console.log("   # Edit an existing workflow");
    console.log("   curl -X POST http://localhost:3000/gpt \\");
    console.log('     -H "Content-Type: application/json" \\');
    console.log(
      '     -d \'{"prompt": "Add a VAE node", "context": {"workflowId": "example_workflow"}}\''
    );
    console.log("");
    console.log("   # Search workflows");
    console.log("   curl -X POST http://localhost:3000/gpt \\");
    console.log('     -H "Content-Type: application/json" \\');
    console.log('     -d \'{"prompt": "Find workflows with KSampler"}\'');
    console.log("");

    // 5. Configuration Instructions
    console.log("5️⃣ Configuration Instructions");
    console.log("   To enable GPT functionality:");
    console.log("   1. Copy env.example to .env");
    console.log("   2. Add your OpenAI API key: OPENAI_API_KEY=your_key_here");
    console.log("   3. Restart the server");
    console.log("");

    console.log("🎉 Demo completed! The server is ready to use.");
    console.log("📚 Check README.md for detailed documentation.");
    console.log("🧪 Run examples/test-requests.js for more test commands.");
  } catch (error) {
    if (error.code === "ECONNREFUSED") {
      console.log("❌ Server is not running. Start it with: npm run dev");
    } else {
      console.log("❌ Demo failed:", error.message);
    }
  }
}

// Run the demo
runDemo();
