const express = require('express');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

// Temporary in-memory hubs for Task 3; replaced by Mongoose Hub model in Task 4
const hubs = [
  { _id: '1', name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { _id: '2', name: 'Surat Express Hub', city: 'Surat', pincode: '395003', isOperational: true },
  { _id: '3', name: 'Vadodara North Hub', city: 'Vadodara', pincode: '390001', isOperational: false },
];

router.get('/', (req, res) => {
  res.json({ success: true, hubs });
});

router.patch('/:id', authGuard, authorize('agent'), (req, res) => {
  const hub = hubs.find((h) => h._id === req.params.id);
  if (!hub) {
    return res.status(404).json({ success: false, message: 'Hub not found' });
  }
  hub.isOperational = !hub.isOperational;
  return res.json({ success: true, hub });
});

module.exports = router;
module.exports.hubsStore = hubs;
