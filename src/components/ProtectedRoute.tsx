import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthStorage from '../utils/AuthStorage';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  allowedRoles 
}) => {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  // CRITICAL: Use AuthStorage as ultimate source of truth
  const authData = AuthStorage.get();
  
  // Determine effective auth state - trust storage over context
  const effectiveIsAuthenticated = isAuthenticated || (authData?.token && authData?.user);
  const effectiveUser = user || authData?.user;

  console.log('🛡️ ProtectedRoute check:', {
    path: location.pathname,
    contextAuth: isAuthenticated,
    storageAuth: !!authData?.token,
    effectiveAuth: effectiveIsAuthenticated,
    userRole: effectiveUser?.role,
    allowedRoles
  });

  // If not authenticated by ANY means, redirect to login
  if (!effectiveIsAuthenticated) {
    console.log('❌ No auth found - redirecting to login');
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check role restrictions — redirect to the correct dashboard for their role
  if (allowedRoles && effectiveUser && !allowedRoles.includes(effectiveUser.role)) {
    const roleRedirect: Record<string, string> = {
      admin:    '/dashboard',
      manager:  '/dashboard',
      employee: '/employee-dashboard',
      intern:   '/intern-dashboard',
    };
    const dest = roleRedirect[effectiveUser.role] || '/login';
    console.log(`❌ Role "${effectiveUser.role}" not allowed here - redirecting to ${dest}`);
    return <Navigate to={dest} replace />;
  }

  console.log('✅ Access granted to', location.pathname);
  return <>{children}</>;
};