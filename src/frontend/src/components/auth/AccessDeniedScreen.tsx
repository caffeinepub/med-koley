import { ShieldAlert, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';

interface AccessDeniedScreenProps {
  type: 'unauthenticated' | 'unauthorized';
}

export default function AccessDeniedScreen({ type }: AccessDeniedScreenProps) {
  const navigate = useNavigate();
  const { login } = useInternetIdentity();

  const isUnauthenticated = type === 'unauthenticated';

  return (
    <div className="container flex min-h-[60vh] items-center justify-center py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
            {isUnauthenticated ? (
              <Lock className="h-8 w-8 text-destructive" />
            ) : (
              <ShieldAlert className="h-8 w-8 text-destructive" />
            )}
          </div>
          <CardTitle className="text-2xl">
            {isUnauthenticated ? 'Login Required' : 'Access Denied'}
          </CardTitle>
          <CardDescription>
            {isUnauthenticated
              ? 'You need to be logged in to access this page.'
              : 'You do not have permission to access this page. Admin privileges are required.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {isUnauthenticated ? (
            <Button onClick={login} className="w-full">
              Login
            </Button>
          ) : (
            <Button onClick={() => navigate({ to: '/' })} className="w-full">
              Go to Home
            </Button>
          )}
          <Button variant="outline" onClick={() => navigate({ to: '/' })} className="w-full">
            Back to Catalog
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
