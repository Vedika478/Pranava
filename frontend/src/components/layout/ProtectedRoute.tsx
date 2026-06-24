import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireEnterprise?: boolean;
}

export default function ProtectedRoute({ children, requireEnterprise = false }: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requireEnterprise && user?.role !== 'enterprise') {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
