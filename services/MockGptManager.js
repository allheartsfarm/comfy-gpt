class MockGptManager {
  constructor() {
    this.isInitialized = true;
    console.log("✅ Mock GPT Manager initialized");
  }

  isReady() {
    return this.isInitialized;
  }

  async analyzePrompt(prompt, context = {}) {
    console.log(`🔍 Mock analyzing prompt: ${prompt.substring(0, 50)}...`);

    // Simple rule-based analysis
    const lowerPrompt = prompt.toLowerCase();

    if (
      lowerPrompt.includes("create") ||
      lowerPrompt.includes("generate") ||
      lowerPrompt.includes("make")
    ) {
      return {
        action: "CREATE",
        workflowName: this.generateWorkflowName(prompt),
        description: "Create workflow request",
        parameters: context,
        confidence: 0.9,
      };
    }

    if (
      lowerPrompt.includes("list") ||
      lowerPrompt.includes("show") ||
      lowerPrompt.includes("all")
    ) {
      return {
        action: "LIST",
        workflowName: null,
        description: "List workflows request",
        parameters: {},
        confidence: 0.9,
      };
    }

    if (lowerPrompt.includes("search") || lowerPrompt.includes("find")) {
      return {
        action: "SEARCH",
        workflowName: null,
        description: "Search workflows request",
        parameters: { query: prompt },
        confidence: 0.9,
      };
    }

    if (
      lowerPrompt.includes("edit") ||
      lowerPrompt.includes("modify") ||
      lowerPrompt.includes("update")
    ) {
      // Extract workflow ID from context or prompt
      let workflowId = context.workflowId;
      if (!workflowId && lowerPrompt.includes("workflow")) {
        // Try to extract workflow ID from prompt like "Edit the workflow test_123"
        const match = lowerPrompt.match(/workflow\s+(\w+)/);
        workflowId = match ? match[1] : "workflow";
      }
      return {
        action: "EDIT",
        workflowName: workflowId,
        description: "Edit workflow request",
        parameters: context,
        confidence: 0.9,
      };
    }

    if (lowerPrompt.includes("delete") || lowerPrompt.includes("remove")) {
      // Extract workflow ID from context or prompt
      let workflowId = context.workflowId;
      if (!workflowId && lowerPrompt.includes("workflow")) {
        // Try to extract workflow ID from prompt like "Delete the workflow test_123"
        const match = lowerPrompt.match(/workflow\s+(\w+)/);
        workflowId = match ? match[1] : "workflow";
      }
      return {
        action: "DELETE",
        workflowName: workflowId,
        description: "Delete workflow request",
        parameters: context,
        confidence: 0.9,
      };
    }

    // Default to LIST if no clear action
    return {
      action: "LIST",
      workflowName: null,
      description: "Default list request",
      parameters: {},
      confidence: 0.5,
    };
  }

  async generateWorkflow(prompt, parameters = {}) {
    console.log(
      `🔧 Mock generating workflow for: ${prompt.substring(0, 50)}...`
    );

    // Generate a simple workflow with 5-mini model
    return {
      1: {
        class_type: "CheckpointLoaderSimple",
        inputs: {
          ckpt_name: "5-mini.ckpt",
        },
      },
      2: {
        class_type: "CLIPTextEncode",
        inputs: {
          text: "a beautiful image",
          clip: ["1", 1],
        },
      },
      3: {
        class_type: "CLIPTextEncode",
        inputs: {
          text: "blurry, low quality",
          clip: ["1", 1],
        },
      },
      4: {
        class_type: "EmptyLatentImage",
        inputs: {
          width: 512,
          height: 512,
          batch_size: 1,
        },
      },
      5: {
        class_type: "KSampler",
        inputs: {
          model: ["1", 0],
          positive: ["2", 0],
          negative: ["3", 0],
          latent_image: ["4", 0],
          seed: 123456789,
          steps: 20,
          cfg: 7,
          sampler_name: "euler",
          scheduler: "normal",
          denoise: 1,
        },
      },
      6: {
        class_type: "VAEDecode",
        inputs: {
          vae: ["1", 2],
          samples: ["5", 0],
        },
      },
      7: {
        class_type: "SaveImage",
        inputs: {
          images: ["6", 0],
          filename_prefix: "generated",
        },
      },
    };
  }

  async modifyWorkflow(workflow, modificationPrompt) {
    console.log(
      `✏️ Mock modifying workflow: ${modificationPrompt.substring(0, 50)}...`
    );

    // Create a copy of the workflow and modify it
    const modifiedWorkflow = JSON.parse(JSON.stringify(workflow));

    // If the modification mentions 5-mini, update the checkpoint
    if (modificationPrompt.toLowerCase().includes("5-mini")) {
      // Find the CheckpointLoaderSimple node and update it
      for (const [nodeId, node] of Object.entries(modifiedWorkflow)) {
        if (node.class_type === "CheckpointLoaderSimple") {
          node.inputs.ckpt_name = "5-mini.ckpt";
          break;
        }
      }
    }

    return modifiedWorkflow;
  }

  generateWorkflowName(prompt) {
    // Extract a meaningful name from the prompt and add timestamp to avoid conflicts
    const words = prompt.toLowerCase().split(" ").slice(0, 3);
    const baseName = words.join("_").replace(/[^a-z0-9_]/g, "");
    const timestamp = Date.now().toString().slice(-6); // Last 6 digits of timestamp
    return `${baseName}_${timestamp}` || `workflow_${timestamp}`;
  }
}

module.exports = MockGptManager;
