const ffmpeg = require('fluent-ffmpeg');
const path = require('path');
const Asset = require('../models/assetModel');

class FFmpegService {
  constructor() {
    // Set FFmpeg path if needed
    // ffmpeg.setFfmpegPath('/usr/local/bin/ffmpeg');
  }

  async processImage(asset, outputPath) {
    const { zoom = 1, background, textOverlay, frame, effects = [] } = asset.options;
    
    return new Promise((resolve, reject) => {
      let command = ffmpeg(asset.originalPath);

      // Simple processing - just copy the file for now
      // Complex filters will be implemented later
      command
        .output(outputPath)
        .on('end', () => {
          console.log('Image processing complete');
          resolve();
        })
        .on('error', (err) => {
          console.error('Image processing error:', err);
          reject(err);
        })
        .run();
    });
  }

  async processVideo(asset, outputPath) {
    const { zoom = 1, background, textOverlay, frame, effects = [] } = asset.options;
    
    return new Promise((resolve, reject) => {
      let command = ffmpeg(asset.originalPath);

      // Simple processing - just copy for now
      // Complex filters will be implemented later
      command
        .videoCodec('libx264')
        .audioCodec('aac')
        .format('mp4')
        .output(outputPath)
        .on('end', () => {
          console.log('Video processing complete');
          resolve();
        })
        .on('error', (err) => {
          console.error('Video processing error:', err);
          reject(err);
        })
        .run();
    });
  }

  async processAsset(assetId) {
    let asset;
    try {
      asset = await Asset.findById(assetId);
      if (!asset) throw new Error('Asset not found');

      // Update status to processing
      asset.status = 'processing';
      await asset.save();

      // Generate output path
      const outputPath = path.join('uploads', `processed-${asset._id}${path.extname(asset.originalPath)}`);

      // Process based on asset type
      if (asset.type === 'image') {
        await this.processImage(asset, outputPath);
      } else {
        await this.processVideo(asset, outputPath);
      }

      // Update asset with processed path and status
      asset.processedPath = outputPath;
      asset.status = 'done';
      await asset.save();

      return outputPath;
    } catch (error) {
      console.error('Processing error:', error);
      
      // Update asset status to failed
      if (asset) {
        asset.status = 'failed';
        await asset.save();
      }
      
      throw error;
    }
  }
}

module.exports = new FFmpegService();