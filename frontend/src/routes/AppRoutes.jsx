import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import MainLayout from '../layouts/MainLayout';
import AuthLayout from '../layouts/AuthLayout';
import ProtectedRoute from './ProtectedRoute';

// Pages
import Login from '../pages/Login';
import Register from '../pages/Register';
import Dashboard from '../pages/Dashboard';
import IncidentsList from '../pages/IncidentsList';
import IncidentDetails from '../pages/IncidentDetails';
import CreateIncident from '../pages/CreateIncident';
import UsersManagement from '../pages/UsersManagement';
import Analytics from '../pages/Analytics';
import NotificationsPage from '../pages/NotificationsPage';
import ProfileSettings from '../pages/ProfileSettings';
import NotFound from '../pages/NotFound';

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Auth Public Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* Protected App Routes */}
      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/incidents" element={<IncidentsList />} />
        <Route path="/incidents/new" element={<CreateIncident />} />
        <Route path="/incidents/:id" element={<IncidentDetails />} />
        <Route
          path="/users"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <UsersManagement />
            </ProtectedRoute>
          }
        />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/settings" element={<ProfileSettings />} />
      </Route>

      {/* 404 Wildcard */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
