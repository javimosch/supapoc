const Asset = require('../models/assetModel');
const { addToQueue } = require('../services/queueService');

exports.processAsset = async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id);
    
    if (!asset) {
      return res.status(404).json({ message: 'Asset not found' });
    }

    // Update asset options with new processing parameters
    asset.options = {
      ...asset.options,
      ...req.body
    };
    await asset.save();

    // Add to processing queue
    await addToQueue(asset._id);

    res.json({ 
      message: 'Asset queued for processing',
      assetId: asset._id
    });
  } catch (error) {
    console.error('Processing error:', error);
    res.status(500).json({ message: 'Error processing asset' });
  }
};

exports.getStatus = async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id);
    
    if (!asset) {
      return res.status(404).json({ message: 'Asset not found' });
    }

    res.json({
      status: asset.status,
      processedPath: asset.processedPath
    });
  } catch (error) {
    console.error('Status check error:', error);
    res.status(500).json({ message: 'Error checking status' });
  }
};