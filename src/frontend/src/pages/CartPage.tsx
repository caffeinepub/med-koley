import { useMemo } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useGetCart, useGetAllProducts } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ShoppingCart, Package } from 'lucide-react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';

export default function CartPage() {
  const navigate = useNavigate();
  const { identity, login } = useInternetIdentity();
  const { data: cart, isLoading: cartLoading } = useGetCart();
  const { data: products } = useGetAllProducts();

  const isAuthenticated = !!identity && !identity.getPrincipal().isAnonymous();

  const cartWithProducts = useMemo(() => {
    if (!cart || !products) return [];

    return cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;

        const hasDiscount = product.discount !== undefined && product.discount !== null;
        const originalPrice = Number(product.price);
        const discountAmount = hasDiscount ? Number(product.discount) : 0;
        const finalPrice = originalPrice - discountAmount;

        return {
          ...item,
          product,
          finalPrice,
          subtotal: finalPrice * Number(item.quantity),
        };
      })
      .filter((item) => item !== null);
  }, [cart, products]);

  const total = cartWithProducts.reduce((sum, item) => sum + item.subtotal, 0);

  if (!isAuthenticated) {
    return (
      <div className="container flex min-h-[60vh] items-center justify-center py-12">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <ShoppingCart className="h-8 w-8 text-muted-foreground" />
            </div>
            <CardTitle>Login to View Cart</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button onClick={login} className="w-full">
              Login
            </Button>
            <Button variant="outline" onClick={() => navigate({ to: '/' })} className="w-full">
              Continue Shopping
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (cartLoading) {
    return (
      <div className="container flex min-h-[60vh] items-center justify-center py-12">
        <div className="text-center">
          <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground">Loading cart...</p>
        </div>
      </div>
    );
  }

  if (!cart || cart.length === 0) {
    return (
      <div className="container flex min-h-[60vh] items-center justify-center py-12">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <ShoppingCart className="h-8 w-8 text-muted-foreground" />
            </div>
            <CardTitle>Your Cart is Empty</CardTitle>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate({ to: '/catalog' })} className="w-full">
              Start Shopping
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <h1 className="mb-8 text-3xl font-bold text-foreground">Shopping Cart</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="space-y-4">
            {cartWithProducts.map((item) => (
              <Card key={item.productId.toString()}>
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <div className="flex h-24 w-24 items-center justify-center rounded-lg bg-muted">
                      <Package className="h-12 w-12 text-muted-foreground/40" />
                    </div>
                    <div className="flex-1">
                      <h3 className="mb-1 font-semibold text-foreground">{item.product.name}</h3>
                      <p className="mb-2 text-sm text-muted-foreground">
                        Quantity: {item.quantity.toString()}
                      </p>
                      <div className="flex items-baseline gap-2">
                        <span className="font-semibold text-foreground">
                          ${item.finalPrice.toFixed(2)}
                        </span>
                        <span className="text-sm text-muted-foreground">each</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-foreground">
                        ${item.subtotal.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">${total.toFixed(2)}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={() => navigate({ to: '/checkout' })} className="w-full">
                Proceed to Checkout
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
