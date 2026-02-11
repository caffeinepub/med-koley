import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetOrder, useGetAllProducts } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { CheckCircle2, Package } from 'lucide-react';
import { useMemo } from 'react';

export default function OrderConfirmationPage() {
  const { orderId } = useParams({ from: '/order-confirmation/$orderId' });
  const navigate = useNavigate();
  const { data: order, isLoading } = useGetOrder(orderId);
  const { data: products } = useGetAllProducts();

  const orderItems = useMemo(() => {
    if (!order || !products) return [];

    return order.items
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
  }, [order, products]);

  if (isLoading) {
    return (
      <div className="container flex min-h-[60vh] items-center justify-center py-12">
        <div className="text-center">
          <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground">Loading order...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container flex min-h-[60vh] items-center justify-center py-12">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Order Not Found</CardTitle>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate({ to: '/' })} className="w-full">
              Go to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="mx-auto max-w-3xl">
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/20">
              <CheckCircle2 className="h-10 w-10 text-green-600 dark:text-green-400" />
            </div>
            <CardTitle className="text-2xl">Order Confirmed!</CardTitle>
            <p className="text-muted-foreground">
              Thank you for your order. We'll process it shortly.
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="rounded-lg bg-muted p-4">
              <p className="text-sm text-muted-foreground">Order ID</p>
              <p className="text-lg font-bold text-foreground">#{order.id.toString()}</p>
            </div>

            <Separator />

            <div>
              <h3 className="mb-3 font-semibold text-foreground">Order Items</h3>
              <div className="space-y-3">
                {orderItems.map((item) => (
                  <div key={item.productId.toString()} className="flex gap-3">
                    <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-muted">
                      <Package className="h-8 w-8 text-muted-foreground/40" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-foreground">{item.product.name}</p>
                      <p className="text-sm text-muted-foreground">
                        Quantity: {item.quantity.toString()} × ${item.finalPrice.toFixed(2)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-foreground">${item.subtotal.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span>${Number(order.totalAmount).toFixed(2)}</span>
            </div>

            <Separator />

            <div>
              <h3 className="mb-2 font-semibold text-foreground">Delivery Information</h3>
              <div className="space-y-1 text-sm text-muted-foreground">
                <p>
                  <span className="font-medium">Name:</span> {order.customer}
                </p>
                <p>
                  <span className="font-medium">Contact:</span> {order.contactInfo}
                </p>
                <p>
                  <span className="font-medium">Address:</span>{' '}
                  <span className="whitespace-pre-line">{order.deliveryAddress}</span>
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <Button onClick={() => navigate({ to: '/catalog' })} className="flex-1">
                Continue Shopping
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate({ to: '/' })}
                className="flex-1"
              >
                Go to Home
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
