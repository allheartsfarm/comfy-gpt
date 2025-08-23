const OpenAI = require("openai");
require("dotenv").config();

async function testOpenAI() {
  console.log("🔍 Testing OpenAI API connection...");
  console.log("API Key:", process.env.OPENAI_API_KEY ? "✅ Set" : "❌ Missing");
  console.log("Model:", process.env.OPENAI_MODEL || "gpt-5");

  if (!process.env.OPENAI_API_KEY) {
    console.error("❌ OPENAI_API_KEY not found in .env file");
    return;
  }

  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  try {
    console.log("🔄 Testing simple completion...");

    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-5",
      messages: [
        { role: "user", content: 'Say "Hello World" and nothing else.' },
      ],
      max_completion_tokens: 50,
    });

    const content = response.choices[0].message.content;
    console.log("✅ Response received:", content);
    console.log("✅ API is working!");
  } catch (error) {
    console.error("❌ API Error:", error.message);
    console.error("Full error:", error);
  }
}

testOpenAI();
