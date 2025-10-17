const Asset = require('../models/assetModel');
const path = require('path');

exports.downloadAsset = async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id);
    
    if (!asset) {
      return res.status(404).json({ message: 'Asset not found' });
    }

    if (asset.status !== 'done') {
      return res.status(400).json({ message: 'Asset is not ready for download' });
    }

    res.download(asset.processedPath);
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ message: 'Error downloading asset' });
  }
};