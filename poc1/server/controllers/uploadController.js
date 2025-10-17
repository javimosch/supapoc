const Asset = require('../models/assetModel');

exports.uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const asset = await Asset.create({
      originalPath: req.file.path,
      type: req.file.mimetype.startsWith('image') ? 'image' : 'video',
      status: 'queued',
      options: req.body.options || {}
    });

    res.status(201).json({
      message: 'File uploaded successfully',
      assetId: asset._id
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Error uploading file' });
  }
};