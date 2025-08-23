# ComfyGPT

An Express server with GPT integration for managing ComfyUI workflow files. This server provides a `/gpt` endpoint that accepts natural language prompts and automatically performs actions on ComfyUI workflow files.

## Features

- 🤖 **GPT-Powered Workflow Management**: Use natural language to create, edit, delete, and search ComfyUI workflows
- 📁 **File Management**: Automatic workflow file creation, editing, and deletion with backup support
- 🔍 **Smart Search**: Search through workflow content using natural language queries
- 🛡️ **Security**: Rate limiting, input validation, and secure file operations
- 📊 **Health Monitoring**: Built-in health check endpoint and service status monitoring

## Quick Start

### 1. Installation

```bash
npm install
```

### 2. Configuration

Copy the environment example file and configure your settings:

```bash
cp env.example .env
```

Edit `.env` with your configuration:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4

# ComfyUI Configuration
COMFYUI_WORKFLOWS_DIR=./workflows
COMFYUI_BACKUP_DIR=./backups

# Security
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 3. Start the Server

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3000`

## API Endpoints

### POST `/gpt`

Main endpoint for GPT-powered workflow management.

**Request Body:**

```json
{
  "prompt": "Create a workflow for generating realistic portraits",
  "context": {
    "workflowId": "optional_workflow_id",
    "parameters": {}
  },
  "actionKeys": ["CREATE", "EDIT", "DELETE", "LIST", "SEARCH"]
}
```

**Response:**

```json
{
  "success": true,
  "result": {
    "action": "CREATE",
    "success": true,
    "workflow": {
      "id": "realistic_portraits",
      "name": "realistic_portraits.json",
      "content": {
        /* ComfyUI workflow JSON */
      },
      "nodeCount": 5
    },
    "message": "Successfully created workflow: realistic_portraits.json"
  },
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

### GET `/health`

Health check endpoint.

**Response:**

```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "services": {
    "gpt": true,
    "workflow": true
  }
}
```

### GET `/workflows`

List all available workflows.

### GET `/workflows/:id`

Get a specific workflow by ID.

## Usage Examples

### Creating a Workflow

```bash
curl -X POST http://localhost:3000/gpt \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Create a workflow for generating anime-style portraits with stable diffusion"
  }'
```

### Editing a Workflow

```bash
curl -X POST http://localhost:3000/gpt \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Add a VAE node to the workflow",
    "context": {
      "workflowId": "anime_portraits"
    }
  }'
```

### Searching Workflows

```bash
curl -X POST http://localhost:3000/gpt \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Find workflows that use KSampler"
  }'
```

### Listing Workflows

```bash
curl -X POST http://localhost:3000/gpt \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Show me all available workflows"
  }'
```

### Deleting a Workflow

```bash
curl -X POST http://localhost:3000/gpt \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Delete the test workflow",
    "context": {
      "workflowId": "test_workflow"
    }
  }'
```

## Supported Actions

The server supports the following actions, which can be automatically detected from your prompt or explicitly specified:

- **CREATE**: Generate and save a new ComfyUI workflow
- **EDIT**: Modify an existing workflow
- **DELETE**: Remove a workflow file (with backup)
- **LIST**: Show all available workflows
- **SEARCH**: Search through workflow content

## File Structure

```
comfy-gpt/
├── server.js              # Main Express server
├── services/
│   ├── GptManager.js      # OpenAI GPT integration
│   ├── WorkflowManager.js # File system operations
│   └── ActionRouter.js    # Request routing and coordination
├── workflows/             # ComfyUI workflow files
├── backups/              # Automatic workflow backups
├── package.json
└── README.md
```

## Security Features

- **Rate Limiting**: Configurable request rate limiting
- **Input Validation**: Comprehensive request validation
- **File Validation**: Workflow JSON validation before saving
- **Automatic Backups**: Workflow backups before modifications
- **Error Handling**: Graceful error handling and logging

## Development

### Running Tests

```bash
npm test
```

### Environment Variables

| Variable                  | Description                | Default           |
| ------------------------- | -------------------------- | ----------------- |
| `PORT`                    | Server port                | `3000`            |
| `NODE_ENV`                | Environment mode           | `development`     |
| `OPENAI_API_KEY`          | OpenAI API key             | Required          |
| `OPENAI_MODEL`            | GPT model to use           | `gpt-4`           |
| `COMFYUI_WORKFLOWS_DIR`   | Workflow storage directory | `./workflows`     |
| `COMFYUI_BACKUP_DIR`      | Backup storage directory   | `./backups`       |
| `RATE_LIMIT_WINDOW_MS`    | Rate limit window          | `900000` (15 min) |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window    | `100`             |

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details.
