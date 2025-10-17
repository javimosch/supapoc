const { Queue, Worker } = require('bullmq');
const os = require('os');
const pidusage = require('pidusage');
const ffmpegService = require('./ffmpegService');

// Initialize queue
const processingQueue = new Queue('processing', {
  connection: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379
  }
});

// Calculate optimal concurrency based on CPU cores
const MAX_CONCURRENT_JOBS = Math.max(1, Math.floor(os.cpus().length * 0.7));

// CPU usage monitoring
async function getCPUUsage() {
  const stats = await pidusage(process.pid);
  return stats.cpu;
}

// Queue worker
const worker = new Worker('processing', async (job) => {
  const { assetId } = job.data;
  
  try {
    // Check CPU usage before processing
    const cpuUsage = await getCPUUsage();
    if (cpuUsage > 70) {
      // If CPU usage is too high, delay the job
      await job.moveToDelayed(Date.now() + 5000);
      return;
    }

    // Process the asset
    await ffmpegService.processAsset(assetId);
  } catch (error) {
    console.error(`Processing error for asset ${assetId}:`, error);
    throw error;
  }
}, {
  concurrency: MAX_CONCURRENT_JOBS,
  connection: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379
  }
});

// Queue monitoring and error handling
worker.on('completed', (job) => {
  console.log(`Job ${job.id} completed for asset ${job.data.assetId}`);
});

worker.on('failed', (job, err) => {
  console.error(`Job ${job.id} failed for asset ${job.data.assetId}:`, err);
});

// Queue management functions
const addToQueue = async (assetId) => {
  await processingQueue.add('process-asset', { assetId }, {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 1000
    }
  });
};

const getQueueStatus = async (jobId) => {
  const job = await processingQueue.getJob(jobId);
  if (!job) return null;
  return {
    id: job.id,
    status: await job.getState(),
    progress: job.progress
  };
};

module.exports = {
  addToQueue,
  getQueueStatus
};