import React, { useEffect, useState } from 'react';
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

// Custom tooltip for Vessel Chart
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

export default function AggregatedDashboard() {
  const [vessels, setVessels] = useState([]);
  const [selectedVesselId, setSelectedVesselId] = useState('');
  const [fromDate, setFromDate] = useState(defaultFromDate());
  const [toDate, setToDate] = useState(defaultToDate());
  
  const [aggChartData, setAggChartData] = useState([]);
  const [vesselChartData, setVesselChartData] = useState([]);
  
  const [loadingAgg, setLoadingAgg] = useState(true);
  const [loadingVessel, setLoadingVessel] = useState(false);
  const [errorAgg, setErrorAgg] = useState('');
  const [errorVessel, setErrorVessel] = useState('');

  // Load the vessel list once
  useEffect(() => {
    axiosInstance.get('/vessels/')
      .then((res) => {
        setVessels(res.data);
        if (res.data.length > 0) {
          setSelectedVesselId(res.data[0].id);
        }
      })
      .catch((err) => console.error('Failed to load vessels:', err));
  }, []);

  // Reload aggregated chart
  useEffect(() => {
    setLoadingAgg(true);
    setErrorAgg('');
    axiosInstance
      .get('/rates/aggregated/', { params: { from: fromDate, to: toDate } })
      .then((res) => setAggChartData(res.data))
      .catch((err) => {
        console.error('Failed to load aggregated data:', err);
        setErrorAgg('Failed to load chart data. Please try again.');
      })
      .finally(() => setLoadingAgg(false));
  }, [fromDate, toDate]);

  // Reload vessel chart
  useEffect(() => {
    if (!selectedVesselId) return;
    setLoadingVessel(true);
    setErrorVessel('');
    axiosInstance
      .get(`/rates/vessel/${selectedVesselId}/`, { params: { from: fromDate, to: toDate } })
      .then((res) => setVesselChartData(res.data))
      .catch((err) => {
        console.error('Failed to load vessel rates:', err);
        setErrorVessel('Failed to load chart data. Please try again.');
      })
      .finally(() => setLoadingVessel(false));
  }, [selectedVesselId, fromDate, toDate]);

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Vessel Market Dashboard</h2>
      </div>

      <div className="filters-card">
        <div className="filter-group">
          <label>Select Vessel</label>
          <select value={selectedVesselId} onChange={(e) => setSelectedVesselId(e.target.value)}>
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
        <h3>Hire vs Market Rate (Hover to see HS Code)</h3>
        {loadingVessel ? (
          <p>Loading chart...</p>
        ) : errorVessel ? (
          <p style={{ color: 'red' }}>{errorVessel}</p>
        ) : vesselChartData.length === 0 ? (
          <p>No data available for this vessel in this date range.</p>
        ) : (
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={vesselChartData}>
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

      <div className="chart-card">
        <h3>Aggregated Hire vs Market (All Vessels)</h3>
        {loadingAgg ? (
          <p>Loading chart...</p>
        ) : errorAgg ? (
          <p style={{ color: 'red' }}>{errorAgg}</p>
        ) : aggChartData.length === 0 ? (
          <p>No data available for this date range.</p>
        ) : (
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={aggChartData}>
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
