import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth, rolePath, type HostelRole } from '@/context/AuthContext';

export const ProtectedRoute: React.FC<{ allowedRoles?: HostelRole[] }> = ({ allowedRoles }) => {
  const { loading, user, role, memberships, membership, authError } = useAuth();
  const location = useLocation();

  if (loading) return <main className="min-h-screen grid place-items-center bg-slate-50"><p className="text-sm font-medium text-slate-600">Restoring your MessMate session…</p></main>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (authError) return <main className="min-h-screen grid place-items-center bg-slate-50 px-4"><div className="max-w-md rounded-2xl border border-rose-200 bg-white p-6 text-center shadow"><h1 className="font-bold text-slate-900">Could not verify account access</h1><p className="mt-2 text-sm text-rose-700">{authError}</p><p className="mt-2 text-xs text-slate-500">Sign out and try again, or contact your hostel owner.</p></div></main>;
  if (memberships.length > 1 && !membership) return <Navigate to="/select-hostel" replace state={{ from: location.pathname }} />;
  if (!role) return <Navigate to="/login" replace state={{ membershipRequired: true }} />;
  if (allowedRoles && !allowedRoles.includes(role)) return <Navigate to={rolePath(role)} replace />;
  return <Outlet />;
};
