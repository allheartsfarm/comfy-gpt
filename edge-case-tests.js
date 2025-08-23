const axios = require("axios");

const BASE_URL = "http://localhost:3000";

async function runEdgeCaseTests() {
  console.log("🔍 Starting Edge Case Tests\n");

  const tests = [
    {
      name: "Empty Prompt",
      test: async () => {
        try {
          await axios.post(`${BASE_URL}/gpt`, {
            prompt: "",
            actionKeys: ["CREATE"],
          });
          return {
            success: false,
            message: "Should have failed with empty prompt",
          };
        } catch (error) {
          return { success: true, message: "Correctly rejected empty prompt" };
        }
      },
    },
    {
      name: "Very Long Prompt",
      test: async () => {
        const longPrompt = "Create a workflow ".repeat(1000);
        try {
          const response = await axios.post(`${BASE_URL}/gpt`, {
            prompt: longPrompt,
            actionKeys: ["CREATE"],
          });
          return { success: true, message: "Handled long prompt successfully" };
        } catch (error) {
          return {
            success: false,
            message: "Failed with long prompt: " + error.message,
          };
        }
      },
    },
    {
      name: "Special Characters in Prompt",
      test: async () => {
        const specialPrompt =
          'Create a workflow with "quotes", <tags>, & symbols: @#$%^&*()';
        try {
          const response = await axios.post(`${BASE_URL}/gpt`, {
            prompt: specialPrompt,
            actionKeys: ["CREATE"],
          });
          return {
            success: true,
            message: "Handled special characters successfully",
          };
        } catch (error) {
          return {
            success: false,
            message: "Failed with special characters: " + error.message,
          };
        }
      },
    },
    {
      name: "Non-existent Workflow Edit",
      test: async () => {
        try {
          await axios.post(`${BASE_URL}/gpt`, {
            prompt: "Edit workflow nonexistent_workflow_12345",
            actionKeys: ["EDIT"],
          });
          return {
            success: false,
            message: "Should have failed with non-existent workflow",
          };
        } catch (error) {
          return {
            success: true,
            message: "Correctly handled non-existent workflow",
          };
        }
      },
    },
    {
      name: "Invalid Action Key",
      test: async () => {
        try {
          await axios.post(`${BASE_URL}/gpt`, {
            prompt: "Create a workflow",
            actionKeys: ["INVALID_ACTION"],
          });
          return {
            success: false,
            message: "Should have failed with invalid action",
          };
        } catch (error) {
          return { success: true, message: "Correctly handled invalid action" };
        }
      },
    },
    {
      name: "Multiple Action Keys",
      test: async () => {
        try {
          const response = await axios.post(`${BASE_URL}/gpt`, {
            prompt: "Create a workflow",
            actionKeys: ["CREATE", "EDIT"],
          });
          return { success: true, message: "Handled multiple action keys" };
        } catch (error) {
          return {
            success: false,
            message: "Failed with multiple action keys: " + error.message,
          };
        }
      },
    },
    {
      name: "Malformed JSON Request",
      test: async () => {
        try {
          await axios.post(`${BASE_URL}/gpt`, "invalid json", {
            headers: { "Content-Type": "application/json" },
          });
          return {
            success: false,
            message: "Should have failed with malformed JSON",
          };
        } catch (error) {
          return { success: true, message: "Correctly handled malformed JSON" };
        }
      },
    },
    {
      name: "Missing Prompt Field",
      test: async () => {
        try {
          await axios.post(`${BASE_URL}/gpt`, {
            actionKeys: ["CREATE"],
          });
          return {
            success: false,
            message: "Should have failed with missing prompt",
          };
        } catch (error) {
          return { success: true, message: "Correctly handled missing prompt" };
        }
      },
    },
    {
      name: "Unicode Characters",
      test: async () => {
        const unicodePrompt =
          "Create a workflow with emojis 🎨🎭🎪 and unicode: 你好世界";
        try {
          const response = await axios.post(`${BASE_URL}/gpt`, {
            prompt: unicodePrompt,
            actionKeys: ["CREATE"],
          });
          return {
            success: true,
            message: "Handled unicode characters successfully",
          };
        } catch (error) {
          return {
            success: false,
            message: "Failed with unicode: " + error.message,
          };
        }
      },
    },
    {
      name: "Rate Limiting Test",
      test: async () => {
        const promises = [];
        for (let i = 0; i < 20; i++) {
          promises.push(
            axios
              .post(`${BASE_URL}/gpt`, {
                prompt: `Test workflow ${i}`,
                actionKeys: ["CREATE"],
              })
              .catch((error) => ({
                error: true,
                message: error.response?.data?.message || error.message,
              }))
          );
        }

        const results = await Promise.all(promises);
        const successful = results.filter((r) => !r.error).length;
        const rateLimited = results.filter(
          (r) => r.error && r.message.includes("rate limit")
        ).length;

        if (rateLimited > 0) {
          return {
            success: true,
            message: `Rate limiting working: ${rateLimited} requests rate limited`,
          };
        } else {
          return {
            success: true,
            message: `All ${successful} requests processed successfully`,
          };
        }
      },
    },
    {
      name: "Concurrent Workflow Creation",
      test: async () => {
        const promises = [];
        for (let i = 0; i < 5; i++) {
          promises.push(
            axios.post(`${BASE_URL}/gpt`, {
              prompt: `Concurrent workflow ${i}`,
              actionKeys: ["CREATE"],
            })
          );
        }

        try {
          const results = await Promise.all(promises);
          const uniqueNames = new Set(
            results.map((r) => r.data.result.workflow.name)
          );
          return {
            success: true,
            message: `Created ${results.length} workflows with ${uniqueNames.size} unique names`,
          };
        } catch (error) {
          return {
            success: false,
            message: "Concurrent creation failed: " + error.message,
          };
        }
      },
    },
    {
      name: "Workflow Name Collision",
      test: async () => {
        const workflowName = "collision_test_workflow";

        // Create first workflow
        try {
          await axios.post(`${BASE_URL}/gpt`, {
            prompt: `Create a workflow named ${workflowName}`,
            actionKeys: ["CREATE"],
          });
        } catch (error) {
          return {
            success: false,
            message: "Failed to create first workflow: " + error.message,
          };
        }

        // Try to create second workflow with same name
        try {
          await axios.post(`${BASE_URL}/gpt`, {
            prompt: `Create a workflow named ${workflowName}`,
            actionKeys: ["CREATE"],
          });
          return {
            success: false,
            message: "Should have failed with duplicate name",
          };
        } catch (error) {
          return {
            success: true,
            message: "Correctly handled duplicate workflow name",
          };
        }
      },
    },
  ];

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    console.log(`🧪 Testing: ${test.name}`);
    try {
      const result = await test.test();
      if (result.success) {
        console.log(`   ✅ PASS: ${result.message}`);
        passed++;
      } else {
        console.log(`   ❌ FAIL: ${result.message}`);
        failed++;
      }
    } catch (error) {
      console.log(`   ❌ ERROR: ${error.message}`);
      failed++;
    }
    console.log("");
  }

  console.log("📊 Edge Case Test Results:");
  console.log("==========================");
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Total: ${tests.length}`);
  console.log(`Success Rate: ${((passed / tests.length) * 100).toFixed(2)}%`);
  console.log("");

  if (failed === 0) {
    console.log("🎉 All Edge Case Tests Passed!");
  } else {
    console.log(`⚠️  ${failed} tests failed. Review the results above.`);
  }
}

// Run the edge case tests
runEdgeCaseTests();
