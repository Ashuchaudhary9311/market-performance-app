import React, { useEffect, useState } from 'react';
import axiosInstance from '../api/axiosInstance';

// Admin-only screen for entering a new day's market/hire rate for a vessel.
export default function AddRateForm() {
  const [vessels, setVessels] = useState([]);
  const [form, setForm] = useState({
    vessel: '',
    date: new Date().toISOString().split('T')[0],
    hs_code: '',
    market_rate: '',
    hire_rate: '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    axiosInstance.get('/vessels/').then((res) => setVessels(res.data));
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setSubmitting(true);

    try {
      await axiosInstance.post('/rates/', form);
      setMessage('Rate entry saved successfully.');
      // Reset only the numeric/text fields, keep vessel and date for faster entry
      setForm({ ...form, hs_code: '', market_rate: '', hire_rate: '' });
    } catch (err) {
      const detail = err.response?.data?.non_field_errors?.[0]
        || 'Could not save this entry. Check the fields and try again.';
      setError(detail);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="dashboard">
      <h2>Add Daily Rate</h2>

      <form className="add-rate-form" onSubmit={handleSubmit}>
        <label>Vessel</label>
        <select name="vessel" value={form.vessel} onChange={handleChange} required>
          <option value="">-- Select a vessel --</option>
          {vessels.map((v) => (
            <option key={v.id} value={v.id}>{v.name} ({v.region_name})</option>
          ))}
        </select>

        <label>Date</label>
        <input type="date" name="date" value={form.date} onChange={handleChange} required />

        <label>HS Code</label>
        <input
          type="text"
          name="hs_code"
          placeholder="e.g. HS1_38"
          value={form.hs_code}
          onChange={handleChange}
          required
        />

        <label>Market Rate</label>
        <input
          type="number"
          step="0.01"
          name="market_rate"
          value={form.market_rate}
          onChange={handleChange}
          required
        />

        <label>Hire Rate</label>
        <input
          type="number"
          step="0.01"
          name="hire_rate"
          value={form.hire_rate}
          onChange={handleChange}
          required
        />

        {message && <p className="success-text">{message}</p>}
        {error && <p className="error-text">{error}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : 'Save Entry'}
        </button>
      </form>
    </div>
  );
}
