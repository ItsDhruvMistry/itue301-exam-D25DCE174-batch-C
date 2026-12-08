const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', ({ trackingId, destinationCity, customerEmail }) => {
  try {
    console.log(
      `[NOTIFY] start ${new Date().toISOString()} - Sending SMS/Email to ${customerEmail || 'customer'} for parcel ${trackingId} to ${destinationCity}`
    );

    setTimeout(() => {
      try {
        console.log(
          `[NOTIFY] done ${new Date().toISOString()} - Notification sent for ${trackingId}`
        );
      } catch (err) {
        console.error('[NOTIFY] error in timer:', err.message);
      }
    }, 2000);
  } catch (err) {
    console.error('[NOTIFY] error:', err.message);
  }
});
