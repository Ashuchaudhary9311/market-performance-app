import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Navbar from './components/Navbar';
import Login from './components/Login';
import PrivateRoute from './components/PrivateRoute';
import AggregatedDashboard from './components/AggregatedDashboard';
import VesselDashboard from './components/VesselDashboard';
import AddRateForm from './components/AddRateForm';

// Shows the navbar + page content for any logged-in route
function AppLayout({ children }) {
  const { user } = useAuth();
  return (
    <>
      {user && <Navbar />}
      <main className="page-content">{children}</main>
    </>
  );
}

// Extra guard for the "Add Data" page - only Admins may enter it
function AdminRoute({ children }) {
  const { isAdmin } = useAuth();
  return isAdmin ? children : <Navigate to="/" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        path="/"
        element={
          <PrivateRoute>
            <AppLayout><AggregatedDashboard /></AppLayout>
          </PrivateRoute>
        }
      />

      <Route
        path="/vessel/:vesselId"
        element={
          <PrivateRoute>
            <AppLayout><VesselDashboard /></AppLayout>
          </PrivateRoute>
        }
      />

      <Route
        path="/add-data"
        element={
          <PrivateRoute>
            <AdminRoute>
              <AppLayout><AddRateForm /></AppLayout>
            </AdminRoute>
          </PrivateRoute>
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
