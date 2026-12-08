import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

export default function BookParcelPage() {
  const [hubs, setHubs] = useState([]);
  const [originHub, setOriginHub] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState(1);
  const [serviceType, setServiceType] = useState('standard');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [trackingId, setTrackingId] = useState('');
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  // Derived during render, not stored in separate state
  const numericWeight = Number(weightKg) || 0;
  const estimate =
    serviceType === 'express'
      ? Math.round((50 + 20 * numericWeight) * 1.5)
      : Math.round(50 + 20 * numericWeight);

  useEffect(() => {
    async function fetchHubs() {
      try {
        const res = await fetch(`${API_URL}/hubs`);
        const data = await res.json();
        if (res.ok && data.hubs) {
          setHubs(data.hubs);
          const firstOperational = data.hubs.find((h) => h.isOperational);
          if (firstOperational) {
            setOriginHub(firstOperational._id);
          }
        }
      } catch (err) {
        setError('Failed to load hubs');
      }
    }
    fetchHubs();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setTrackingId('');
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId: originHub,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Booking failed');
      }

      setTrackingId(data.parcel.trackingId);
      setDestinationCity('');
      setWeightKg(1);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-container">
      <div className="form-card">
        <h2>Book a Parcel</h2>
        {error && <p className="error-msg">{error}</p>}
        {trackingId && (
          <p className="success-msg">
            Parcel booked successfully! Tracking ID: <strong>{trackingId}</strong>
          </p>
        )}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Origin Hub</label>
            <select
              value={originHub}
              onChange={(e) => setOriginHub(e.target.value)}
              required
            >
              <option value="">-- Select Origin Hub --</option>
              {hubs.map((hub) => (
                <option key={hub._id} value={hub._id}>
                  {hub.name} ({hub.city}) {hub.isOperational ? '' : '[Offline]'}
                </option>
              ))}
            </select>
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
            <strong>Estimated charge:</strong>
            <span>₹{estimate}</span>
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Booking...' : 'Book Parcel'}
          </button>
        </form>
      </div>
    </div>
  );
}
