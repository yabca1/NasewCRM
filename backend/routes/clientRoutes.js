const express = require('express');
const {
  getClients,
  getClient,
  createClient,
  updateClient,
  deleteClient,
  addCommunication
} = require('../controllers/clientController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

const router = express.Router();

router.get('/', auth, getClients);
router.get('/:id', auth, getClient);
router.post('/', auth, roleCheck('Admin', 'Sales Agent'), createClient);
router.put('/:id', auth, updateClient);
router.delete('/:id', auth, roleCheck('Admin'), deleteClient);
router.post('/:id/communications', auth, addCommunication);

module.exports = router;