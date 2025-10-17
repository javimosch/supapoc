const express = require('express');
const router = express.Router();
const Asset = require('../models/assetModel');

router.get('/:id', async (req, res) => {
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
});

module.exports = router;
