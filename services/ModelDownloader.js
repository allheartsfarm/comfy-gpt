const fs = require('fs-extra');
const path = require('path');
const https = require('https');
const http = require('http');
const { pipeline } = require('stream/promises');

class ModelDownloader {
  constructor() {
    this.modelsDir = process.env.COMFYUI_MODELS_DIR || './models';
    this.checkpointsDir = path.join(this.modelsDir, 'checkpoints');
    this.vaeDir = path.join(this.modelsDir, 'vae');
    this.loraDir = path.join(this.modelsDir, 'loras');
    this.embeddingsDir = path.join(this.modelsDir, 'embeddings');
    this.upscalersDir = path.join(this.modelsDir, 'upscalers');
    
    this.initialize();
  }

  async initialize() {
    try {
      // Create model directories
      await fs.ensureDir(this.modelsDir);
      await fs.ensureDir(this.checkpointsDir);
      await fs.ensureDir(this.vaeDir);
      await fs.ensureDir(this.loraDir);
      await fs.ensureDir(this.embeddingsDir);
      await fs.ensureDir(this.upscalersDir);
      
      console.log(`✅ Model Downloader initialized`);
      console.log(`📁 Models directory: ${this.modelsDir}`);
    } catch (error) {
      console.error('❌ Failed to initialize Model Downloader:', error.message);
    }
  }

  async downloadFile(url, destination) {
    return new Promise((resolve, reject) => {
      const protocol = url.startsWith('https:') ? https : http;
      
      const request = protocol.get(url, (response) => {
        if (response.statusCode !== 200) {
          reject(new Error(`HTTP ${response.statusCode}: ${response.statusMessage}`));
          return;
        }

        const fileStream = fs.createWriteStream(destination);
        const totalSize = parseInt(response.headers['content-length'], 10);
        let downloadedSize = 0;

        response.on('data', (chunk) => {
          downloadedSize += chunk.length;
          const progress = totalSize ? ((downloadedSize / totalSize) * 100).toFixed(2) : 'unknown';
          process.stdout.write(`\r📥 Downloading: ${progress}% (${(downloadedSize / 1024 / 1024).toFixed(2)}MB)`);
        });

        response.pipe(fileStream);

        fileStream.on('finish', () => {
          fileStream.close();
          process.stdout.write('\n');
          console.log(`✅ Downloaded: ${path.basename(destination)}`);
          resolve(destination);
        });

        fileStream.on('error', (error) => {
          fs.unlink(destination, () => {}); // Delete partial file
          reject(error);
        });
      });

      request.on('error', (error) => {
        reject(error);
      });

      request.setTimeout(300000, () => { // 5 minute timeout
        request.destroy();
        reject(new Error('Download timeout'));
      });
    });
  }

  async downloadModel(modelType, modelName, url) {
    try {
      let targetDir;
      let fileName = modelName;

      switch (modelType.toLowerCase()) {
        case 'checkpoint':
        case 'ckpt':
          targetDir = this.checkpointsDir;
          if (!fileName.endsWith('.ckpt') && !fileName.endsWith('.safetensors')) {
            fileName += '.safetensors';
          }
          break;
        case 'vae':
          targetDir = this.vaeDir;
          if (!fileName.endsWith('.vae.pt') && !fileName.endsWith('.safetensors')) {
            fileName += '.safetensors';
          }
          break;
        case 'lora':
          targetDir = this.loraDir;
          if (!fileName.endsWith('.safetensors')) {
            fileName += '.safetensors';
          }
          break;
        case 'embedding':
        case 'embeddings':
          targetDir = this.embeddingsDir;
          if (!fileName.endsWith('.pt')) {
            fileName += '.pt';
          }
          break;
        case 'upscaler':
        case 'upscalers':
          targetDir = this.upscalersDir;
          if (!fileName.endsWith('.pth')) {
            fileName += '.pth';
          }
          break;
        default:
          targetDir = this.modelsDir;
      }

      const destination = path.join(targetDir, fileName);
      
      // Check if file already exists
      if (await fs.pathExists(destination)) {
        console.log(`ℹ️  Model already exists: ${fileName}`);
        return destination;
      }

      console.log(`🔄 Downloading ${modelType}: ${fileName}`);
      console.log(`📡 URL: ${url}`);
      
      await this.downloadFile(url, destination);
      return destination;
    } catch (error) {
      console.error(`❌ Failed to download ${modelType} ${modelName}:`, error.message);
      throw error;
    }
  }

  async downloadRequiredModels(workflow) {
    const requiredModels = this.extractRequiredModels(workflow);
    const downloadedModels = [];

    for (const model of requiredModels) {
      try {
        const modelPath = await this.downloadModel(model.type, model.name, model.url);
        downloadedModels.push({
          type: model.type,
          name: model.name,
          path: modelPath
        });
      } catch (error) {
        console.warn(`⚠️  Could not download ${model.type} ${model.name}: ${error.message}`);
      }
    }

    return downloadedModels;
  }

  extractRequiredModels(workflow) {
    const models = [];
    const workflowStr = JSON.stringify(workflow);

    // Common model patterns in ComfyUI workflows
    const modelPatterns = [
      {
        type: 'checkpoint',
        patterns: [
          /"ckpt_name":\s*"([^"]+)"/g,
          /"model_name":\s*"([^"]+)"/g,
          /"checkpoint_name":\s*"([^"]+)"/g
        ]
      },
      {
        type: 'vae',
        patterns: [
          /"vae_name":\s*"([^"]+)"/g,
          /"vae_file":\s*"([^"]+)"/g
        ]
      },
      {
        type: 'lora',
        patterns: [
          /"lora_name":\s*"([^"]+)"/g,
          /"lora_file":\s*"([^"]+)"/g
        ]
      },
      {
        type: 'embedding',
        patterns: [
          /"embedding_name":\s*"([^"]+)"/g,
          /"embedding_file":\s*"([^"]+)"/g
        ]
      }
    ];

    for (const modelType of modelPatterns) {
      for (const pattern of modelType.patterns) {
        let match;
        while ((match = pattern.exec(workflowStr)) !== null) {
          const modelName = match[1];
          if (modelName && !modelName.startsWith('[') && !modelName.startsWith('http')) {
            // Generate a default URL for common models
            const url = this.getModelUrl(modelName, modelType.type);
            models.push({
              type: modelType.type,
              name: modelName,
              url: url
            });
          }
        }
      }
    }

    return models;
  }

  getModelUrl(modelName, modelType) {
    // Default URLs for common models
    const modelUrls = {
      'checkpoint': {
        'sd_xl_base_1.0.safetensors': 'https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0/resolve/main/sd_xl_base_1.0.safetensors',
        'sd_xl_refiner_1.0.safetensors': 'https://huggingface.co/stabilityai/stable-diffusion-xl-refiner-1.0/resolve/main/sd_xl_refiner_1.0.safetensors',
        'v1-5-pruned.ckpt': 'https://huggingface.co/runwayml/stable-diffusion-v1-5/resolve/main/v1-5-pruned.ckpt',
        'v2-1_768-ema-pruned.ckpt': 'https://huggingface.co/stabilityai/stable-diffusion-2-1/resolve/main/v2-1_768-ema-pruned.ckpt'
      },
      'vae': {
        'sd_xl_base_1.0.vae.pt': 'https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0/resolve/main/sd_xl_base_1.0.vae.pt',
        'sd_xl_refiner_1.0.vae.pt': 'https://huggingface.co/stabilityai/stable-diffusion-xl-refiner-1.0/resolve/main/sd_xl_refiner_1.0.vae.pt'
      }
    };

    return modelUrls[modelType]?.[modelName] || null;
  }

  async listDownloadedModels() {
    const models = {
      checkpoints: [],
      vae: [],
      loras: [],
      embeddings: [],
      upscalers: []
    };

    try {
      const dirs = [
        { key: 'checkpoints', path: this.checkpointsDir },
        { key: 'vae', path: this.vaeDir },
        { key: 'loras', path: this.loraDir },
        { key: 'embeddings', path: this.embeddingsDir },
        { key: 'upscalers', path: this.upscalersDir }
      ];

      for (const dir of dirs) {
        if (await fs.pathExists(dir.path)) {
          const files = await fs.readdir(dir.path);
          models[dir.key] = files.filter(file => 
            !file.startsWith('.') && 
            (file.endsWith('.ckpt') || file.endsWith('.safetensors') || 
             file.endsWith('.pt') || file.endsWith('.pth'))
          );
        }
      }

      return models;
    } catch (error) {
      console.error('Error listing models:', error);
      return models;
    }
  }

  async getModelPath(modelName, modelType = 'checkpoint') {
    let searchDir;
    
    switch (modelType.toLowerCase()) {
      case 'checkpoint':
      case 'ckpt':
        searchDir = this.checkpointsDir;
        break;
      case 'vae':
        searchDir = this.vaeDir;
        break;
      case 'lora':
        searchDir = this.loraDir;
        break;
      case 'embedding':
        searchDir = this.embeddingsDir;
        break;
      case 'upscaler':
        searchDir = this.upscalersDir;
        break;
      default:
        searchDir = this.modelsDir;
    }

    const possibleExtensions = ['.safetensors', '.ckpt', '.pt', '.pth'];
    
    for (const ext of possibleExtensions) {
      const fullPath = path.join(searchDir, modelName + ext);
      if (await fs.pathExists(fullPath)) {
        return fullPath;
      }
    }

    // Try without extension
    const fullPath = path.join(searchDir, modelName);
    if (await fs.pathExists(fullPath)) {
      return fullPath;
    }

    return null;
  }
}

module.exports = ModelDownloader;
