import { useState } from 'react';
import ParcelCard from '../components/ParcelCard';

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);

  function handleCancel(trackingId) {
    setParcels((prev) =>
      prev.map((p) =>
        p.trackingId === trackingId ? { ...p, status: 'cancelled' } : p
      )
    );
  }

  return (
    <div className="page-container">
      <h2>My Parcels</h2>
      {parcels.length === 0 ? (
        <p className="empty-msg">No parcels booked yet.</p>
      ) : (
        <div className="parcel-grid">
          {parcels.map((parcel) => (
            <ParcelCard
              key={parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
