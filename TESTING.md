# ComfyGPT Testing Guide

This guide covers all the testing options available for the ComfyGPT system, with a focus on testing with the 5-mini model.

## Prerequisites

1. Make sure the server is running:
   ```bash
   npm start
   ```

2. Ensure you have the required dependencies:
   ```bash
   npm install
   ```

## Test Files Overview

### 1. `comprehensive-test.js` - Full System Test Suite
**Purpose**: Comprehensive testing of all routes, commands, and functionality
**Coverage**: 
- Health check endpoint
- All workflow management routes
- GPT endpoint with various inputs
- All Action Router actions (CREATE, LIST, SEARCH, EDIT, DELETE)
- Workflow validation and backup functionality
- Error handling and rate limiting

**Run with**:
```bash
node comprehensive-test.js
```

### 2. `test-5-mini.js` - 5-mini Model Specific Tests
**Purpose**: Focused testing specifically for 5-mini model workflows
**Coverage**:
- Creating workflows with 5-mini model
- Different types of workflows (anime, sci-fi, landscape, portrait)
- Editing workflows to use 5-mini
- Searching for 5-mini workflows

**Run with**:
```bash
node test-5-mini.js
```

### 3. `quick-test-commands.js` - Manual Testing Script
**Purpose**: Quick manual testing of individual commands
**Coverage**: Individual test functions for each command type

**Run with**:
```bash
node quick-test-commands.js
```

**Or test individual functions**:
```javascript
const { testHealth, testCreateWorkflow } = require('./quick-test-commands');
await testHealth();
await testCreateWorkflow();
```

## Available Routes and Commands

### HTTP Routes

1. **Health Check**: `GET /health`
   - Returns server status and service health

2. **List Workflows**: `GET /workflows`
   - Returns all available workflows

3. **Get Specific Workflow**: `GET /workflows/:id`
   - Returns a specific workflow by ID

4. **GPT Endpoint**: `POST /gpt`
   - Main endpoint for all GPT-powered operations

### Action Router Commands

1. **CREATE** - Create new workflows
   ```json
   {
     "prompt": "Create a workflow for anime portraits with 5-mini model",
     "actionKeys": ["CREATE"]
   }
   ```

2. **LIST** - List all workflows
   ```json
   {
     "prompt": "Show me all workflows",
     "actionKeys": ["LIST"]
   }
   ```

3. **SEARCH** - Search workflows
   ```json
   {
     "prompt": "Search for workflows with 5-mini model",
     "actionKeys": ["SEARCH"]
   }
   ```

4. **EDIT** - Edit existing workflows
   ```json
   {
     "prompt": "Edit workflow test_workflow to use 5-mini model",
     "actionKeys": ["EDIT"],
     "context": { "workflowId": "test_workflow" }
   }
   ```

5. **DELETE** - Delete workflows
   ```json
   {
     "prompt": "Delete workflow test_workflow",
     "actionKeys": ["DELETE"],
     "context": { "workflowId": "test_workflow" }
   }
   ```

## Testing with 5-mini Model

The system has been configured to work with the 5-mini model. All test workflows will use `5-mini.ckpt` as the checkpoint.

### Example 5-mini Workflow Creation

```bash
curl -X POST http://localhost:3000/gpt \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Create a workflow for generating anime portraits using 5-mini model",
    "actionKeys": ["CREATE"],
    "context": {
      "model": "5-mini",
      "style": "anime",
      "resolution": "512x512"
    }
  }'
```

### Testing Different Workflow Types

1. **Anime Portraits**:
   ```json
   {
     "prompt": "Create an anime portrait generation workflow using 5-mini model",
     "actionKeys": ["CREATE"]
   }
   ```

2. **Sci-fi Scenes**:
   ```json
   {
     "prompt": "Create a sci-fi spaceship scene workflow with 5-mini model",
     "actionKeys": ["CREATE"]
   }
   ```

3. **Landscapes**:
   ```json
   {
     "prompt": "Create a landscape generation workflow using 5-mini model",
     "actionKeys": ["CREATE"]
   }
   ```

4. **Portraits**:
   ```json
   {
     "prompt": "Create a realistic portrait workflow using 5-mini model",
     "actionKeys": ["CREATE"]
   }
   ```

## Test Results Interpretation

### Success Indicators
- ✅ All tests pass
- HTTP 200 responses
- Proper JSON responses with expected structure
- Workflows contain "5-mini" model references

### Common Issues
- ❌ Server not running (start with `npm start`)
- ❌ Missing dependencies (run `npm install`)
- ❌ Invalid workflow structure
- ❌ Model not found (ensure 5-mini.ckpt is available)

## Manual Testing Examples

### Test Health Check
```bash
curl http://localhost:3000/health
```

### Test List Workflows
```bash
curl http://localhost:3000/workflows
```

### Test Create Workflow
```bash
curl -X POST http://localhost:3000/gpt \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Create a simple workflow with 5-mini model",
    "actionKeys": ["CREATE"]
  }'
```

### Test Search
```bash
curl -X POST http://localhost:3000/gpt \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Search for 5-mini workflows",
    "actionKeys": ["SEARCH"]
  }'
```

## Continuous Testing

For continuous testing during development, you can use nodemon:

```bash
npm install -g nodemon
nodemon comprehensive-test.js
```

## Troubleshooting

1. **Server Connection Issues**:
   - Ensure server is running on port 3000
   - Check firewall settings
   - Verify no other service is using port 3000

2. **Workflow Creation Failures**:
   - Check if workflows directory exists
   - Verify write permissions
   - Ensure valid workflow structure

3. **Model Issues**:
   - Verify 5-mini.ckpt is in the models/checkpoints directory
   - Check model file permissions
   - Ensure model is compatible with ComfyUI

4. **GPT Service Issues**:
   - Check OpenAI API key configuration
   - Verify internet connection
   - Check API rate limits

## Performance Testing

For stress testing, you can modify the test scripts to:
- Increase the number of concurrent requests
- Test with larger payloads
- Monitor memory usage
- Test rate limiting behavior

## Security Testing

The system includes:
- Input validation
- Rate limiting
- CORS protection
- Helmet security headers
- Error handling without information leakage

Test these features using the comprehensive test suite.
