import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children, permission }) {
  const { token, user } = useSelector((state) => state.auth);
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (permission) {
    const hasPermission = user?.roles?.some((role) =>
      role.permissions?.some((perm) => perm.name === permission)
    );

    if (!hasPermission) {
      return (
        <div style={{ padding: 24 }}>
          <h3>Access Denied</h3>
          <p>You do not have the required permission to view this page.</p>
        </div>
      );
    }
  }

  return children;
}
