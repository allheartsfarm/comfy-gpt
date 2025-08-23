// Jest setup file
require('dotenv').config();

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.PORT = '3001'; // Use different port for tests
process.env.COMFYUI_WORKFLOWS_DIR = '/tmp/test-workflows';
process.env.COMFYUI_BACKUP_DIR = '/tmp/test-backups';

// Global test timeout
jest.setTimeout(30000);

// Clean up after tests
afterAll(async () => {
  // Clean up test directories if they exist
  const fs = require('fs-extra');
  try {
    await fs.remove('/tmp/test-workflows');
    await fs.remove('/tmp/test-backups');
  } catch (error) {
    // Ignore cleanup errors
  }
});
