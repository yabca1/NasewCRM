const express = require('express');
const {
  getPipelines,
  getPipeline,
  createPipeline,
  updatePipelineStage,
  getPipelineStats
} = require('../controllers/pipelineController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

const router = express.Router();

router.get('/', auth, getPipelines);
router.get('/stats', auth, roleCheck('Admin', 'Manager'), getPipelineStats);
router.get('/:id', auth, getPipeline);
router.post('/', auth, createPipeline);
router.patch('/:id/stage', auth, updatePipelineStage);

module.exports = router;