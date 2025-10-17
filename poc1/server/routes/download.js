const express = require('express');
const router = express.Router();
const path = require('path');
const Asset = require('../models/assetModel');

router.get('/:id', async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id);
    
    if (!asset) {
      return res.status(404).json({ message: 'Asset not found' });
    }

    if (asset.status !== 'done') {
      return res.status(400).json({ message: 'Asset not ready for download' });
    }

    if (!asset.processedPath) {
      return res.status(404).json({ message: 'Processed file not found' });
    }

    const filePath = path.resolve(asset.processedPath);
    res.download(filePath);
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ message: 'Error downloading file' });
  }
});

module.exports = router;
