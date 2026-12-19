import React from 'react';
import { Navigate, useOutletContext } from 'react-router-dom';
import authService from '../../services/authService';
import { hasPermission } from '../../config/permissions';

export const RoleGuard = ({ permission, children }) => {
  // Prefer the user the layout just refreshed from the backend.
  const context = useOutletContext();
  const user = context?.currentUser || authService.getCurrentUser();

  if (permission && !hasPermission(user?.role, permission)) {
    return <Navigate to="/access-denied" replace />;
  }

  return children;
};

export default RoleGuard;
