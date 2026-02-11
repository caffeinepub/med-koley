import { Link, useNavigate } from '@tanstack/react-router';
import { ShoppingCart, Package, Tag, Menu, Warehouse } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import LoginButton from '../auth/LoginButton';
import { useGetCart } from '../../hooks/useQueries';
import { useAuth } from '../../hooks/useAuth';
import { useGetCallerUserProfile } from '../../hooks/useQueries';

export default function AppHeader() {
  const navigate = useNavigate();
  const { data: cart } = useGetCart();
  const { isAuthenticated, isAdmin } = useAuth();
  const { data: userProfile } = useGetCallerUserProfile();

  const cartItemCount = cart?.reduce((sum, item) => sum + Number(item.quantity), 0) || 0;

  const NavLinks = () => (
    <>
      <Link
        to="/catalog"
        className="flex items-center gap-2 text-sm font-medium text-foreground/80 transition-colors hover:text-foreground"
      >
        <Package className="h-4 w-4" />
        Products
      </Link>
      <Link
        to="/offers"
        className="flex items-center gap-2 text-sm font-medium text-foreground/80 transition-colors hover:text-foreground"
      >
        <Tag className="h-4 w-4" />
        Offers
      </Link>
      {isAdmin && (
        <>
          <Link
            to="/admin/orders"
            className="flex items-center gap-2 text-sm font-medium text-foreground/80 transition-colors hover:text-foreground"
          >
            Admin Orders
          </Link>
          <Link
            to="/admin/inventory"
            className="flex items-center gap-2 text-sm font-medium text-foreground/80 transition-colors hover:text-foreground"
          >
            <Warehouse className="h-4 w-4" />
            Inventory
          </Link>
        </>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/assets/generated/medishop-logo.dim_512x512.png"
              alt="Med Koley"
              className="h-10 w-10 rounded-lg"
            />
            <span className="text-xl font-bold text-foreground">Med Koley</span>
          </Link>
          <nav className="hidden items-center gap-6 md:flex">
            <NavLinks />
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {isAuthenticated && userProfile && (
            <span className="hidden text-sm text-muted-foreground sm:inline">
              Hello, {userProfile.name}
            </span>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="relative"
            onClick={() => navigate({ to: '/cart' })}
          >
            <ShoppingCart className="h-5 w-5" />
            {cartItemCount > 0 && (
              <Badge
                variant="destructive"
                className="absolute -right-1 -top-1 h-5 min-w-5 rounded-full px-1 text-xs"
              >
                {cartItemCount}
              </Badge>
            )}
          </Button>
          <LoginButton />
          <Sheet>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <nav className="flex flex-col gap-4 pt-8">
                <NavLinks />
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
