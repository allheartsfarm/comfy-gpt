const OpenAI = require("openai");

class GptManager {
  constructor() {
    this.openai = null;
    this.model = process.env.OPENAI_MODEL || "gpt-5";
    this.isInitialized = false;
    this.initialize();
  }

  initialize() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      console.warn(
        "⚠️  OpenAI API key not found. GPT functionality will be limited."
      );
      return;
    }

    try {
      this.openai = new OpenAI({
        apiKey: apiKey,
      });
      this.isInitialized = true;
      console.log(`✅ GPT Manager initialized with model: ${this.model}`);
    } catch (error) {
      console.error("❌ Failed to initialize GPT Manager:", error.message);
    }
  }

  isReady() {
    return this.isInitialized && this.openai !== null;
  }

  async analyzePrompt(prompt, context = {}) {
    if (!this.isReady()) {
      throw new Error("GPT Manager is not properly initialized");
    }

    const systemPrompt = `You are an AI assistant that analyzes user prompts and determines the appropriate actions to take on ComfyUI workflow files.

IMPORTANT: You must respond with ONLY valid JSON. Do not include any explanations, markdown formatting, or additional text.

Available actions:
- CREATE: Create a new workflow file
- EDIT: Modify an existing workflow file
- DELETE: Remove a workflow file
- LIST: List available workflows
- SEARCH: Search through workflows

Context about ComfyUI workflows:
- Workflows are JSON files that define image generation pipelines
- They contain nodes with parameters for image generation
- Common node types: LoadImage, SaveImage, KSampler, CheckpointLoader, etc.

You must respond with exactly this JSON format:
{
  "action": "CREATE|EDIT|DELETE|LIST|SEARCH",
  "workflowName": "suggested filename or null",
  "description": "brief description of what the user wants",
  "parameters": {
    "key": "value pairs for workflow creation/editing"
  },
  "confidence": 0.0-1.0
}

User prompt: ${prompt}
Context: ${JSON.stringify(context)}`;

    const maxRetries = 3;
    let lastError = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`🔄 Attempt ${attempt}/${maxRetries} to analyze prompt...`);

        const response = await this.openai.chat.completions.create({
          model: this.model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: prompt },
          ],
          max_completion_tokens: 1000,
        });

        const content = response.choices[0].message.content;

        // Handle empty or null responses
        if (!content || content.trim() === "") {
          console.warn(`Attempt ${attempt}: GPT returned empty response`);
          if (attempt < maxRetries) {
            await new Promise((resolve) => setTimeout(resolve, 2000)); // Wait 2 seconds before retry
            continue;
          }
          return {
            action: "UNKNOWN",
            workflowName: null,
            description: "Empty response from GPT",
            parameters: {},
            confidence: 0.5,
          };
        }

        try {
          const parsed = JSON.parse(content);
          console.log(`✅ Successfully analyzed prompt on attempt ${attempt}`);
          return parsed;
        } catch (parseError) {
          console.warn(
            `Attempt ${attempt}: Failed to parse GPT response as JSON:`,
            content
          );
          console.warn("Parse error:", parseError.message);
          if (attempt < maxRetries) {
            await new Promise((resolve) => setTimeout(resolve, 2000)); // Wait 2 seconds before retry
            continue;
          }
          return {
            action: "UNKNOWN",
            workflowName: null,
            description: content,
            parameters: {},
            confidence: 0.5,
          };
        }
      } catch (error) {
        console.error(`Attempt ${attempt} failed:`, error.message);
        lastError = error;
        if (attempt < maxRetries) {
          await new Promise((resolve) => setTimeout(resolve, 2000)); // Wait 2 seconds before retry
          continue;
        }
      }
    }

    console.error("All attempts failed, returning fallback response");
    return {
      action: "UNKNOWN",
      workflowName: null,
      description: `GPT analysis failed: ${
        lastError?.message || "Unknown error"
      }`,
      parameters: {},
      confidence: 0.5,
    };
  }

  async generateWorkflow(prompt, parameters = {}) {
    if (!this.isReady()) {
      throw new Error("GPT Manager is not properly initialized");
    }

    const systemPrompt = `You are an expert in ComfyUI workflow creation. Generate a valid ComfyUI workflow JSON based on the user's requirements.

CRITICAL: You must respond with ONLY valid JSON. No explanations, no markdown, no additional text.

ComfyUI Workflow Structure:
- Workflows are JSON objects with numbered keys (strings like "1", "2", "3")
- Each node has properties like "class_type", "inputs", etc.
- Common workflow includes: CheckpointLoader, KSampler, VAE, CLIPLoader, etc.

You must respond with exactly this format:
{
  "1": {
    "class_type": "CheckpointLoaderSimple",
    "inputs": {
      "ckpt_name": "model.ckpt"
    }
  },
  "2": {
    "class_type": "CLIPTextEncode",
    "inputs": {
      "text": "positive prompt",
      "clip": ["1", 1]
    }
  }
}

Generate a complete, valid ComfyUI workflow JSON that can be saved as a .json file.

User requirements: ${prompt}
Additional parameters: ${JSON.stringify(parameters)}`;

    const maxRetries = 3;
    let lastError = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(
          `🔄 Attempt ${attempt}/${maxRetries} to generate workflow...`
        );

        const response = await this.openai.chat.completions.create({
          model: this.model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: prompt },
          ],
          max_completion_tokens: 2000,
        });

        const content = response.choices[0].message.content;

        // Handle empty or null responses
        if (!content || content.trim() === "") {
          console.warn(`Attempt ${attempt}: GPT returned empty response`);
          lastError = new Error("GPT returned empty response");
          if (attempt < maxRetries) {
            await new Promise((resolve) => setTimeout(resolve, 2000)); // Wait 2 seconds before retry
            continue;
          }
          throw lastError;
        }

        try {
          const parsed = JSON.parse(content);
          console.log(
            `✅ Successfully generated workflow on attempt ${attempt}`
          );
          return parsed;
        } catch (parseError) {
          console.warn(
            `Attempt ${attempt}: Failed to parse workflow JSON:`,
            content
          );
          console.warn("Parse error:", parseError.message);
          lastError = new Error("Generated workflow is not valid JSON");
          if (attempt < maxRetries) {
            await new Promise((resolve) => setTimeout(resolve, 2000)); // Wait 2 seconds before retry
            continue;
          }
          throw lastError;
        }
      } catch (error) {
        console.error(`Attempt ${attempt} failed:`, error.message);
        lastError = error;
        if (attempt < maxRetries) {
          await new Promise((resolve) => setTimeout(resolve, 2000)); // Wait 2 seconds before retry
          continue;
        }
      }
    }

    throw new Error(
      `Workflow generation failed after ${maxRetries} attempts: ${lastError.message}`
    );
  }

  async modifyWorkflow(workflow, modificationPrompt) {
    if (!this.isReady()) {
      throw new Error("GPT Manager is not properly initialized");
    }

    const systemPrompt = `You are an expert in modifying ComfyUI workflows. Modify the provided workflow based on the user's requirements.

Current workflow: ${JSON.stringify(workflow, null, 2)}

Modification request: ${modificationPrompt}

Return the modified workflow as valid JSON. Maintain the workflow structure and only make the requested changes.`;

    try {
      const response = await this.openai.chat.completions.create({
        model: this.model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: modificationPrompt },
        ],
        max_completion_tokens: 2000,
      });

      const content = response.choices[0].message.content;

      try {
        return JSON.parse(content);
      } catch (parseError) {
        console.warn("Failed to parse modified workflow JSON:", content);
        throw new Error("Modified workflow is not valid JSON");
      }
    } catch (error) {
      console.error("Error modifying workflow:", error);
      throw new Error(`Workflow modification failed: ${error.message}`);
    }
  }
}

module.exports = GptManager;
