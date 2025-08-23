const axios = require("axios");

const BASE_URL = "http://localhost:3000";

async function runAdvancedTests() {
  console.log("🚀 Starting Advanced ComfyGPT Tests\n");

  try {
    // Test 1: Health Check
    console.log("1️⃣ Testing Health Check...");
    const health = await axios.get(`${BASE_URL}/health`);
    console.log("✅ Health:", health.data.status);
    console.log(
      "✅ Services:",
      Object.keys(health.data.services)
        .map((s) => `${s}: ${health.data.services[s]}`)
        .join(", ")
    );
    console.log("");

    // Test 2: Create Complex Anime Workflow
    console.log("2️⃣ Creating Complex Anime Workflow...");
    const animeWorkflow = await axios.post(`${BASE_URL}/gpt`, {
      prompt:
        "Create an advanced anime workflow with multiple samplers, upscaling, and face restoration",
      actionKeys: ["CREATE"],
    });
    console.log("✅ Created:", animeWorkflow.data.result.workflow.name);
    console.log("✅ Nodes:", animeWorkflow.data.result.workflow.nodeCount);
    console.log("");

    // Test 3: Create Realistic Portrait Workflow
    console.log("3️⃣ Creating Realistic Portrait Workflow...");
    const portraitWorkflow = await axios.post(`${BASE_URL}/gpt`, {
      prompt:
        "Create a workflow for generating photorealistic portraits with advanced lighting and detail enhancement",
      actionKeys: ["CREATE"],
    });
    console.log("✅ Created:", portraitWorkflow.data.result.workflow.name);
    console.log("✅ Nodes:", portraitWorkflow.data.result.workflow.nodeCount);
    console.log("");

    // Test 4: List All Workflows
    console.log("4️⃣ Listing All Workflows...");
    const workflows = await axios.get(`${BASE_URL}/workflows`);
    console.log(`✅ Found ${workflows.data.workflows.length} workflows:`);
    workflows.data.workflows.forEach((wf) => {
      console.log(`   📄 ${wf.name} (${wf.nodeCount} nodes, ${wf.size} bytes)`);
    });
    console.log("");

    // Test 5: Search for Specific Workflows
    console.log("5️⃣ Searching for Anime Workflows...");
    const searchResults = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Find all anime-related workflows",
    });
    console.log(`✅ Found ${searchResults.data.result.count} anime workflows`);
    searchResults.data.result.results.forEach((result) => {
      console.log(`   🎨 ${result.name} (relevance: ${result.relevance})`);
    });
    console.log("");

    // Test 6: Edit Existing Workflow
    console.log("6️⃣ Editing Workflow...");
    const firstWorkflow = workflows.data.workflows[0];
    const editResult = await axios.post(`${BASE_URL}/gpt`, {
      prompt: `Modify ${firstWorkflow.id} to add more sampling steps and increase image quality`,
      actionKeys: ["EDIT"],
    });
    console.log("✅ Edited:", editResult.data.result.workflow.name);
    console.log(
      "✅ New node count:",
      editResult.data.result.workflow.nodeCount
    );
    console.log("");

    // Test 7: Create Workflow with Specific Parameters
    console.log("7️⃣ Creating Workflow with Specific Parameters...");
    const specificWorkflow = await axios.post(`${BASE_URL}/gpt`, {
      prompt:
        "Create a workflow for generating 4K landscape images with specific checkpoint and sampler settings",
      actionKeys: ["CREATE"],
    });
    console.log("✅ Created:", specificWorkflow.data.result.workflow.name);
    console.log(
      "✅ Content preview:",
      JSON.stringify(
        specificWorkflow.data.result.workflow.content,
        null,
        2
      ).substring(0, 200) + "..."
    );
    console.log("");

    // Test 8: Test Natural Language Search
    console.log("8️⃣ Testing Natural Language Search...");
    const naturalSearch = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Show me workflows that can generate high-quality images",
    });
    console.log("✅ Search query:", naturalSearch.data.result.query);
    console.log("✅ Results:", naturalSearch.data.result.count);
    console.log("");

    // Test 9: Create Workflow for Specific Use Case
    console.log("9️⃣ Creating Specialized Workflow...");
    const specializedWorkflow = await axios.post(`${BASE_URL}/gpt`, {
      prompt:
        "Create a workflow for generating sci-fi concept art with cyberpunk aesthetics and neon lighting",
      actionKeys: ["CREATE"],
    });
    console.log("✅ Created:", specializedWorkflow.data.result.workflow.name);
    console.log(
      "✅ Description:",
      specializedWorkflow.data.result.analysis.description
    );
    console.log("");

    // Test 10: Final Workflow Count
    console.log("🔟 Final Workflow Count...");
    const finalWorkflows = await axios.get(`${BASE_URL}/workflows`);
    console.log(
      `✅ Total workflows created: ${finalWorkflows.data.workflows.length}`
    );
    console.log("");

    // Test 11: Test Error Handling
    console.log("1️⃣1️⃣ Testing Error Handling...");
    try {
      await axios.post(`${BASE_URL}/gpt`, {
        prompt: "Edit a non-existent workflow called 'nonexistent'",
        actionKeys: ["EDIT"],
      });
    } catch (error) {
      console.log("✅ Error handled correctly:", error.response.data.message);
    }
    console.log("");

    // Test 12: Performance Test
    console.log("1️⃣2️⃣ Performance Test (Multiple Concurrent Requests)...");
    const startTime = Date.now();
    const promises = [];

    for (let i = 0; i < 3; i++) {
      promises.push(
        axios.post(`${BASE_URL}/gpt`, {
          prompt: `Create a simple test workflow ${i + 1}`,
          actionKeys: ["CREATE"],
        })
      );
    }

    const results = await Promise.all(promises);
    const endTime = Date.now();

    console.log(
      `✅ Created ${results.length} workflows in ${endTime - startTime}ms`
    );
    console.log("");

    console.log("🎉 All Advanced Tests Completed Successfully!");
    console.log("📊 Summary:");
    console.log(`   • Health: ✅`);
    console.log(
      `   • Workflows Created: ${finalWorkflows.data.workflows.length}`
    );
    console.log(`   • Search: ✅`);
    console.log(`   • Edit: ✅`);
    console.log(`   • Error Handling: ✅`);
    console.log(`   • Performance: ✅`);
  } catch (error) {
    console.error("❌ Test failed:", error.response?.data || error.message);
  }
}

// Run the tests
runAdvancedTests();
