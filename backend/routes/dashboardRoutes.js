const express = require('express');
const { getDashboardStats, getSalesPerformance } = require('../controllers/dashboardController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

const router = express.Router();

router.get('/stats', auth, getDashboardStats);
router.get('/sales-performance', auth, roleCheck('Admin', 'Manager'), getSalesPerformance);

module.exports = router;