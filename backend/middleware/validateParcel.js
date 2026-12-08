function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (typeof destinationCity !== 'string' || destinationCity.trim() === '') {
    return res.status(400).json({ success: false, message: 'destinationCity must be a non-empty string' });
  }

  if (typeof weightKg !== 'number' || Number.isNaN(weightKg)) {
    return res.status(400).json({ success: false, message: 'weightKg must be a number' });
  }

  if (serviceType !== 'standard' && serviceType !== 'express') {
    return res.status(400).json({ success: false, message: 'serviceType must be standard or express' });
  }

  next();
}

module.exports = validateParcel;
