import { useState } from 'react';

export default function BookParcelPage() {
  const [originHub, setOriginHub] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState(1);
  const [serviceType, setServiceType] = useState('standard');
  const [message, setMessage] = useState('');

  // Derived during render, not stored in separate state
  const numericWeight = Number(weightKg) || 0;
  const estimate =
    serviceType === 'express'
      ? Math.round((50 + 20 * numericWeight) * 1.5)
      : Math.round(50 + 20 * numericWeight);

  function handleSubmit(e) {
    e.preventDefault();
    setMessage(`Estimated charge: Rs. ${estimate} (API connected in Task 2)`);
  }

  return (
    <div className="page-container">
      <div className="form-card">
        <h2>Book a Parcel</h2>
        {message && <p className="success-msg">{message}</p>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Origin Hub ID</label>
            <input
              type="text"
              value={originHub}
              onChange={(e) => setOriginHub(e.target.value)}
              placeholder="Select or enter Origin Hub ID"
              required
            />
          </div>
          <div className="form-group">
            <label>Destination City</label>
            <input
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Ahmedabad"
              required
            />
          </div>
          <div className="form-group">
            <label>Weight (kg)</label>
            <input
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Service Type</label>
            <select
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
            >
              <option value="standard">Standard</option>
              <option value="express">Express</option>
            </select>
          </div>
          <div className="estimate-box">
            <strong>Estimated Charge:</strong> Rs. {estimate}
          </div>
          <button type="submit" className="btn-primary">
            Book Parcel
          </button>
        </form>
      </div>
    </div>
  );
}
