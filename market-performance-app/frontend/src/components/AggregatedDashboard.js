import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import axiosInstance from '../api/axiosInstance';

// Default date range: last 90 days, matches what seed_data.py generates
function defaultFromDate() {
  const d = new Date();
  d.setDate(d.getDate() - 90);
  return d.toISOString().split('T')[0];
}
function defaultToDate() {
  return new Date().toISOString().split('T')[0];
}

export default function AggregatedDashboard() {
  const [vessels, setVessels] = useState([]);
  const [selectedVesselId, setSelectedVesselId] = useState('');
  const [fromDate, setFromDate] = useState(defaultFromDate());
  const [toDate, setToDate] = useState(defaultToDate());
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  // Load the vessel list once, to populate the dropdown
  useEffect(() => {
    axiosInstance.get('/vessels/')
      .then((res) => setVessels(res.data))
      .catch((err) => console.error('Failed to load vessels:', err));
  }, []);

  // Reload the aggregated chart whenever the date range changes
  useEffect(() => {
    setLoading(true);
    setError('');
    axiosInstance
      .get('/rates/aggregated/', { params: { from: fromDate, to: toDate } })
      .then((res) => setChartData(res.data))
      .catch((err) => {
        console.error('Failed to load aggregated data:', err);
        setError('Failed to load chart data. Please try again.');
      })
      .finally(() => setLoading(false));
  }, [fromDate, toDate]);

  const handleVesselChange = (e) => {
    const vesselId = e.target.value;
    setSelectedVesselId(vesselId);
    if (vesselId) {
      navigate(`/vessel/${vesselId}`);
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Vessel Market Dashboard</h2>
      </div>

      <div className="filters-card">
        <div className="filter-group">
          <label>Select Vessel</label>
          <select value={selectedVesselId} onChange={handleVesselChange}>
            <option value="">-- View a single vessel --</option>
            {vessels.map((v) => (
              <option key={v.id} value={v.id}>{v.name}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>From Date</label>
          <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
        </div>

        <div className="filter-group">
          <label>To Date</label>
          <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
        </div>
      </div>

      <div className="chart-card">
        <h3>Aggregated Hire vs Market (All Vessels)</h3>
        {loading ? (
          <p>Loading chart...</p>
        ) : error ? (
          <p style={{ color: 'red' }}>{error}</p>
        ) : chartData.length === 0 ? (
          <p>No data available for this date range.</p>
        ) : (
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="hire_rate_sum" name="Hire Rate Sum" stroke="#f5b400" dot={false} />
              <Line type="monotone" dataKey="market_rate_sum" name="Market Rate Sum" stroke="#3b6fd6" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
