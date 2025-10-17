const express = require('express');
const router = express.Router();
const processController = require('../controllers/processController');

router.post('/:id', processController.processAsset);
router.get('/:id/status', processController.getStatus);

module.exports = router;