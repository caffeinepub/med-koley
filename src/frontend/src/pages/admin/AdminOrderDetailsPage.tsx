import { useState, useMemo } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetOrder, useGetAllProducts, useUpdateOrderStatus } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import OrderStatusBadge from '../../components/OrderStatusBadge';
import { ArrowLeft, Package } from 'lucide-react';
import { toast } from 'sonner';
import { Variant_new_shipped_cancelled_completed_confirmed } from '../../backend';

export default function AdminOrderDetailsPage() {
  const { orderId } = useParams({ from: '/admin/orders/$orderId' });
  const navigate = useNavigate();
  const { data: order, isLoading } = useGetOrder(orderId);
  const { data: products } = useGetAllProducts();
  const updateStatus = useUpdateOrderStatus();

  const [selectedStatus, setSelectedStatus] = useState<string>('');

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

  const handleStatusUpdate = async () => {
    if (!selectedStatus || !order) return;

    try {
      await updateStatus.mutateAsync({
        orderId: order.id,
        status: selectedStatus as Variant_new_shipped_cancelled_completed_confirmed,
      });
      toast.success('Order status updated successfully');
      setSelectedStatus('');
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update order status');
    }
  };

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
            <Button onClick={() => navigate({ to: '/admin/orders' })} className="w-full">
              Back to Orders
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <Button
        variant="ghost"
        onClick={() => navigate({ to: '/admin/orders' })}
        className="mb-6 gap-2"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Orders
      </Button>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Order #{order.id.toString()}</CardTitle>
                  <p className="text-sm text-muted-foreground">Order details and items</p>
                </div>
                <OrderStatusBadge status={order.status} />
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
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
                        <p className="font-semibold text-foreground">
                          ${item.subtotal.toFixed(2)}
                        </p>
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
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Customer Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Customer Name</p>
                <p className="text-foreground">{order.customer}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Contact Information</p>
                <p className="text-foreground">{order.contactInfo}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Delivery Address</p>
                <p className="whitespace-pre-line text-foreground">{order.deliveryAddress}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Update Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Current Status</Label>
                <div>
                  <OrderStatusBadge status={order.status} />
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="status">New Status</Label>
                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger id="status">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new_">New</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="shipped">Shipped</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleStatusUpdate}
                disabled={!selectedStatus || updateStatus.isPending}
                className="w-full"
              >
                {updateStatus.isPending ? 'Updating...' : 'Update Status'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
