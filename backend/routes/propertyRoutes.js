const express = require('express');
const {
  getProperties,
  getProperty,
  createProperty,
  updateProperty,
  updatePropertyStatus,
  deleteProperty
} = require('../controllers/propertyController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

const router = express.Router();

router.get('/', auth, getProperties);
router.get('/:id', auth, getProperty);
router.post('/', auth, roleCheck('Admin', 'Operations Officer'), createProperty);
router.put('/:id', auth, roleCheck('Admin', 'Operations Officer'), updateProperty);
router.patch('/:id/status', auth, updatePropertyStatus);
router.delete('/:id', auth, roleCheck('Admin'), deleteProperty);

module.exports = router;