# Quick Setup Guide

## 🚀 Getting GPT Functionality Working

The server is running but GPT functionality is not initialized because the OpenAI API key is missing.

### Step 1: Get Your OpenAI API Key

1. Go to [OpenAI Platform](https://platform.openai.com/api-keys)
2. Sign in or create an account
3. Click "Create new secret key"
4. Copy the generated API key

### Step 2: Configure the Environment

1. Edit the `.env` file:

   ```bash
   nano .env
   # or
   code .env
   ```

2. Replace this line:

   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   ```

   With your actual API key:

   ```env
   OPENAI_API_KEY=sk-your-actual-api-key-here
   ```

### Step 3: Restart the Server

```bash
# Stop the current server (Ctrl+C)
# Then restart it
npm run dev
```

### Step 4: Test GPT Functionality

```bash
node test-gpt.js
```

## ✅ Expected Output

After setting up the API key, you should see:

```
🚀 ComfyGPT server running on port 3000
✅ GPT Manager initialized with model: gpt-5
```

And the health check should show:

```json
{
  "status": "healthy",
  "services": {
    "gpt": true,
    "workflow": true
  }
}
```

## 🧪 Test Commands

Once GPT is working, try these commands:

```bash
# Create a workflow
curl -X POST http://localhost:3000/gpt \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Create a workflow for generating anime portraits"}'

# List workflows
curl -X POST http://localhost:3000/gpt \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Show me all workflows"}'

# Search workflows
curl -X POST http://localhost:3000/gpt \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Find workflows with KSampler"}'
```

## 🔧 Troubleshooting

- **"GPT Manager is not properly initialized"**: Make sure you've set the API key and restarted the server
- **"Invalid API key"**: Check that your API key is correct and has sufficient credits
- **Rate limiting**: The server includes rate limiting (100 requests per 15 minutes)

## 💡 Tips

- Keep your API key secure and never commit it to version control
- The `.env` file is already in `.gitignore` to prevent accidental commits
- You can monitor your API usage at [OpenAI Usage](https://platform.openai.com/usage)
