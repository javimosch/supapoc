const os = require('os');
const pidusage = require('pidusage');

class ResourceMonitor {
  constructor() {
    this.cpuThreshold = 70; // 70% CPU usage threshold
    this.memoryThreshold = 0.8; // 80% memory usage threshold
  }

  async getCPUUsage() {
    const stats = await pidusage(process.pid);
    return stats.cpu;
  }

  getMemoryUsage() {
    const used = process.memoryUsage().heapUsed;
    const total = os.totalmem();
    return (used / total) * 100;
  }

  async canProcessNewJob() {
    const [cpuUsage, memoryUsage] = await Promise.all([
      this.getCPUUsage(),
      this.getMemoryUsage()
    ]);

    return cpuUsage < this.cpuThreshold && memoryUsage < this.memoryThreshold;
  }

  getSystemLoad() {
    const load = os.loadavg();
    return {
      oneMinute: load[0],
      fiveMinutes: load[1],
      fifteenMinutes: load[2]
    };
  }
}

module.exports = new ResourceMonitor();