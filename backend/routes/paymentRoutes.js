const express = require('express');
const {
  getPayments,
  getPayment,
  createPayment,
  validatePayment,
  addEvidence
} = require('../controllers/paymentController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

const router = express.Router();

router.get('/', auth, getPayments);
router.get('/:id', auth, getPayment);
router.post('/', auth, roleCheck('Admin', 'Operations Officer'), createPayment);
router.patch('/:id/validate', auth, roleCheck('Admin', 'Operations Officer'), validatePayment);
router.post('/:id/evidence', auth, roleCheck('Admin', 'Operations Officer'), addEvidence);

module.exports = router;