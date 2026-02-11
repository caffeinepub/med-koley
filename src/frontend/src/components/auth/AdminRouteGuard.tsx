import { ReactNode } from 'react';
import { useAuth } from '../../hooks/useAuth';
import AccessDeniedScreen from './AccessDeniedScreen';

interface AdminRouteGuardProps {
  children: ReactNode;
}

export default function AdminRouteGuard({ children }: AdminRouteGuardProps) {
  const { isAuthenticated, isAdmin, isLoadingAuth } = useAuth();

  if (isLoadingAuth) {
    return (
      <div className="container flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AccessDeniedScreen type="unauthenticated" />;
  }

  if (!isAdmin) {
    return <AccessDeniedScreen type="unauthorized" />;
  }

  return <>{children}</>;
}
