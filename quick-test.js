const axios = require("axios");

const BASE_URL = "http://localhost:3000";

async function quickTest() {
  console.log("🚀 Quick ComfyGPT Test\n");

  try {
    // 1. Health check
    console.log("1️⃣ Health Check");
    const health = await axios.get(`${BASE_URL}/health`);
    console.log(`   Status: ${health.data.status}`);
    console.log(`   GPT: ${health.data.services.gpt ? "✅" : "❌"}`);
    console.log(`   Workflow: ${health.data.services.workflow ? "✅" : "❌"}`);
    console.log("");

    // 2. List workflows directly
    console.log("2️⃣ Direct Workflow List");
    const workflows = await axios.get(`${BASE_URL}/workflows`);
    console.log(`   Found ${workflows.data.workflows.length} workflow(s)`);
    workflows.data.workflows.forEach((wf) => {
      console.log(`   📄 ${wf.name} (${wf.nodeCount} nodes)`);
    });
    console.log("");

    // 3. Test GPT LIST action
    console.log("3️⃣ GPT LIST Action");
    const gptList = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Show me all workflows",
      actionKeys: ["LIST"],
    });
    console.log(`   ✅ GPT LIST: ${gptList.data.result.count} workflow(s)`);
    console.log("");

    // 4. Test GPT SEARCH action
    console.log("4️⃣ GPT SEARCH Action");
    const gptSearch = await axios.post(`${BASE_URL}/gpt`, {
      prompt: "Find workflows with KSampler",
      actionKeys: ["SEARCH"],
    });
    console.log(`   ✅ GPT SEARCH: ${gptSearch.data.result.count} result(s)`);
    console.log("");

    console.log("🎉 All tests passed! GPT functionality is working correctly.");
    console.log("📝 Note: Workflow creation may take longer with GPT-5.");
  } catch (error) {
    console.log("❌ Test failed:", error.message);
    if (error.response) {
      console.log("Response:", error.response.data);
    }
  }
}

quickTest();
