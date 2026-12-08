const STATUS_COLORS = {
  booked: '#2563eb',
  'in-transit': '#ea580c',
  'out-for-delivery': '#9333ea',
  delivered: '#16a34a',
  cancelled: '#6b7280',
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeColor = STATUS_COLORS[status] || '#6b7280';

  return (
    <div className="parcel-card">
      <div className="parcel-card-header">
        <span className="tracking-id">{trackingId}</span>
        <span
          className="status-pill"
          style={{ backgroundColor: badgeColor }}
        >
          {status}
        </span>
      </div>

      <div className="parcel-card-body">
        <p><strong>Destination:</strong> <span>{destinationCity}</span></p>
        <p><strong>Weight:</strong> <span>{weightKg} kg</span></p>
        <p>
          <strong>Service:</strong>
          <span>
            {serviceType}
            {serviceType === 'express' && (
              <span className="express-tag">EXPRESS</span>
            )}
          </span>
        </p>
        <p><strong>Charge:</strong> <span>₹{charge}</span></p>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-actions">
          <button
            type="button"
            className="btn-cancel"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
