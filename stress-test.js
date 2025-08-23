const axios = require("axios");

const BASE_URL = "http://localhost:3000";

async function stressTest() {
  console.log("🔥 Starting Stress Test for ComfyGPT\n");

  const testConfigs = [
    {
      name: "Simple Workflows",
      prompt: "Create a basic workflow",
      count: 5,
    },
    {
      name: "Complex Workflows",
      prompt:
        "Create an advanced workflow with multiple samplers and upscaling",
      count: 3,
    },
    {
      name: "Search Operations",
      prompt: "Find workflows",
      count: 10,
    },
    {
      name: "Mixed Operations",
      operations: [
        { type: "CREATE", prompt: "Create a test workflow" },
        { type: "SEARCH", prompt: "Search for workflows" },
        { type: "LIST", prompt: "List all workflows" },
      ],
      count: 5,
    },
  ];

  const results = {
    totalRequests: 0,
    successfulRequests: 0,
    failedRequests: 0,
    totalTime: 0,
    averageResponseTime: 0,
    workflowsCreated: 0,
    searchesPerformed: 0,
  };

  for (const config of testConfigs) {
    console.log(`📊 Testing: ${config.name}`);

    if (config.operations) {
      // Mixed operations test
      for (let i = 0; i < config.count; i++) {
        for (const op of config.operations) {
          const startTime = Date.now();
          try {
            const response = await axios.post(`${BASE_URL}/gpt`, {
              prompt: op.prompt,
              actionKeys: [op.type],
            });

            const endTime = Date.now();
            const responseTime = endTime - startTime;

            results.totalRequests++;
            results.successfulRequests++;
            results.totalTime += responseTime;

            if (op.type === "CREATE") results.workflowsCreated++;
            if (op.type === "SEARCH") results.searchesPerformed++;

            console.log(`   ✅ ${op.type}: ${responseTime}ms`);
          } catch (error) {
            results.totalRequests++;
            results.failedRequests++;
            console.log(
              `   ❌ ${op.type}: ${
                error.response?.data?.message || error.message
              }`
            );
          }
        }
      }
    } else {
      // Single operation test
      for (let i = 0; i < config.count; i++) {
        const startTime = Date.now();
        try {
          const response = await axios.post(`${BASE_URL}/gpt`, {
            prompt: config.prompt,
            actionKeys: ["CREATE"],
          });

          const endTime = Date.now();
          const responseTime = endTime - startTime;

          results.totalRequests++;
          results.successfulRequests++;
          results.totalTime += responseTime;
          results.workflowsCreated++;

          console.log(`   ✅ Request ${i + 1}: ${responseTime}ms`);
        } catch (error) {
          results.totalRequests++;
          results.failedRequests++;
          console.log(
            `   ❌ Request ${i + 1}: ${
              error.response?.data?.message || error.message
            }`
          );
        }
      }
    }
    console.log("");
  }

  // Concurrent load test
  console.log("🚀 Concurrent Load Test (10 simultaneous requests)...");
  const concurrentStart = Date.now();
  const concurrentPromises = [];

  for (let i = 0; i < 10; i++) {
    concurrentPromises.push(
      axios
        .post(`${BASE_URL}/gpt`, {
          prompt: `Create workflow ${i + 1}`,
          actionKeys: ["CREATE"],
        })
        .catch((error) => ({
          error: true,
          message: error.response?.data?.message || error.message,
        }))
    );
  }

  const concurrentResults = await Promise.all(concurrentPromises);
  const concurrentEnd = Date.now();
  const concurrentTime = concurrentEnd - concurrentStart;

  const successfulConcurrent = concurrentResults.filter((r) => !r.error).length;
  console.log(`✅ Concurrent test completed in ${concurrentTime}ms`);
  console.log(`✅ Successful: ${successfulConcurrent}/10`);
  console.log("");

  // Calculate final statistics
  results.averageResponseTime = results.totalTime / results.successfulRequests;
  const successRate =
    (results.successfulRequests / results.totalRequests) * 100;

  console.log("📈 Stress Test Results:");
  console.log("========================");
  console.log(`Total Requests: ${results.totalRequests}`);
  console.log(`Successful: ${results.successfulRequests}`);
  console.log(`Failed: ${results.failedRequests}`);
  console.log(`Success Rate: ${successRate.toFixed(2)}%`);
  console.log(
    `Average Response Time: ${results.averageResponseTime.toFixed(2)}ms`
  );
  console.log(`Total Time: ${results.totalTime}ms`);
  console.log(`Workflows Created: ${results.workflowsCreated}`);
  console.log(`Searches Performed: ${results.searchesPerformed}`);
  console.log(`Concurrent Test Time: ${concurrentTime}ms`);
  console.log("");

  // Final workflow count
  try {
    const finalCount = await axios.get(`${BASE_URL}/workflows`);
    console.log(`📊 Final Workflow Count: ${finalCount.data.workflows.length}`);
  } catch (error) {
    console.log("❌ Could not get final workflow count");
  }

  console.log("🎉 Stress Test Completed!");
}

// Run the stress test
stressTest();
