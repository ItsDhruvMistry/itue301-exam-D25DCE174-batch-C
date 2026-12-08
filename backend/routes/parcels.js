const express = require('express');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const { hubsStore } = require('./hubs');

const router = express.Router();
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

// Temporary in-memory parcels for Task 3; replaced by Mongoose Parcel model in Task 4
const parcels = [];

router.post('/', authGuard, authorize('customer'), validateParcel, (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    const hub = hubsStore.find((h) => h._id === originHubId);
    if (!hub || !hub.isOperational) {
      return res.status(400).json({ success: false, message: 'Origin hub not found or not operational' });
    }

    const baseCharge = 50 + 20 * weightKg;
    const charge = serviceType === 'express' ? Math.round(baseCharge * 1.5) : Math.round(baseCharge);
    const trackingId = `SP${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;

    const parcel = {
      _id: String(Date.now()),
      trackingId,
      customerId: req.user.id,
      originHubId,
      destinationCity: destinationCity.trim(),
      weightKg,
      serviceType,
      charge,
      status: 'booked',
      createdAt: new Date(),
    };
    parcels.push(parcel);

    return res.status(201).json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
});

router.get('/my', authGuard, authorize('customer'), (req, res) => {
  const myParcels = parcels
    .filter((p) => p.customerId === req.user.id)
    .sort((a, b) => b.createdAt - a.createdAt);
  res.json({ success: true, parcels: myParcels });
});

router.patch('/:id/cancel', authGuard, authorize('customer'), (req, res) => {
  const parcel = parcels.find((p) => p._id === req.params.id);
  if (!parcel) {
    return res.status(404).json({ success: false, message: 'Parcel not found' });
  }
  if (parcel.customerId !== req.user.id) {
    return res.status(403).json({ success: false, message: 'Forbidden: not the parcel owner' });
  }
  if (parcel.status !== 'booked') {
    return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' });
  }
  parcel.status = 'cancelled';
  return res.json({ success: true, parcel });
});

router.patch('/:id/status', authGuard, authorize('agent'), (req, res) => {
  const { status } = req.body;
  const parcel = parcels.find((p) => p._id === req.params.id);
  if (!parcel) {
    return res.status(404).json({ success: false, message: 'Parcel not found' });
  }

  const currentIdx = FLOW.indexOf(parcel.status);
  const nextIdx = FLOW.indexOf(status);
  if (currentIdx === -1 || nextIdx !== currentIdx + 1) {
    return res.status(400).json({ success: false, message: 'Invalid status transition' });
  }

  parcel.status = status;
  return res.json({ success: true, parcel });
});

module.exports = router;
