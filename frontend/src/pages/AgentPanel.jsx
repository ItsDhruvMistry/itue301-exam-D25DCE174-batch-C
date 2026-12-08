import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

export default function AgentPanel() {
  const [parcelId, setParcelId] = useState('');
  const [nextStatus, setNextStatus] = useState('in-transit');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const { token } = useAuth();

  async function handleStatusUpdate(e) {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      const res = await fetch(`${API_URL}/parcels/${parcelId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Status update failed');
      }
      setMessage(`Parcel ${data.parcel.trackingId} updated to "${data.parcel.status}"`);
      setParcelId('');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page-container">
      <div className="form-card">
        <h2>Agent Panel — Parcel Status Updates</h2>
        {error && <p className="error-msg">{error}</p>}
        {message && <p className="success-msg">{message}</p>}
        <form onSubmit={handleStatusUpdate}>
          <div className="form-group">
            <label>Parcel ID</label>
            <input
              type="text"
              value={parcelId}
              onChange={(e) => setParcelId(e.target.value)}
              placeholder="Enter Parcel _id"
              required
            />
          </div>
          <div className="form-group">
            <label>Next Status</label>
            <select
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value)}
            >
              <option value="in-transit">in-transit</option>
              <option value="out-for-delivery">out-for-delivery</option>
              <option value="delivered">delivered</option>
            </select>
          </div>
          <button type="submit" className="btn-primary">
            Update Status
          </button>
        </form>
      </div>
    </div>
  );
}
