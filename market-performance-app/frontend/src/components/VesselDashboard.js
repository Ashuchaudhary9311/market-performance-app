import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import axiosInstance from '../api/axiosInstance';

function defaultFromDate() {
  const d = new Date();
  d.setDate(d.getDate() - 90);
  return d.toISOString().split('T')[0];
}
function defaultToDate() {
  return new Date().toISOString().split('T')[0];
}

// Custom tooltip so we can show the HS code alongside the two rates,
// matching the "Hover to see HS Code" behaviour from the screenshot.
function HsCodeTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;

  return (
    <div className="chart-tooltip">
      <p><strong>{label}</strong></p>
      <p style={{ color: '#f5b400' }}>Hire Rate: {point.hire_rate}</p>
      <p style={{ color: '#3b6fd6' }}>Market Rate: {point.market_rate}</p>
      <p>HS Code: {point.hs_code}</p>
    </div>
  );
}

export default function VesselDashboard() {
  const { vesselId } = useParams();
  const navigate = useNavigate();

  const [vessel, setVessel] = useState(null);
  const [fromDate, setFromDate] = useState(defaultFromDate());
  const [toDate, setToDate] = useState(defaultToDate());
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    axiosInstance.get(`/vessels/${vesselId}/`)
      .then((res) => setVessel(res.data))
      .catch((err) => console.error('Failed to load vessel:', err));
  }, [vesselId]);

  useEffect(() => {
    setLoading(true);
    setError('');
    axiosInstance
      .get(`/rates/vessel/${vesselId}/`, { params: { from: fromDate, to: toDate } })
      .then((res) => setChartData(res.data))
      .catch((err) => {
        console.error('Failed to load vessel rates:', err);
        setError('Failed to load chart data. Please try again.');
      })
      .finally(() => setLoading(false));
  }, [vesselId, fromDate, toDate]);

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Vessel Market Dashboard</h2>
        <button className="secondary-button" onClick={() => navigate('/')}>Back</button>
      </div>

      <div className="filters-card">
        <div className="filter-group">
          <label>Vessel</label>
          <input type="text" value={vessel ? vessel.name : '...'} disabled />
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
        <h3>Hire vs Market Rate (Hover to see HS Code)</h3>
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
              <Tooltip content={<HsCodeTooltip />} />
              <Legend />
              <Line type="monotone" dataKey="hire_rate" name="Hire Rate" stroke="#f5b400" dot={false} />
              <Line type="monotone" dataKey="market_rate" name="Market Rate" stroke="#3b6fd6" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
