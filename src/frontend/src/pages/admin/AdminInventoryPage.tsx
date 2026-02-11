import { useState } from 'react';
import { useGetAllProducts, useUpdateProductStock } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { Package, Pill } from 'lucide-react';
import type { Product } from '../../backend';

export default function AdminInventoryPage() {
  const { data: products, isLoading } = useGetAllProducts();
  const updateStockMutation = useUpdateProductStock();
  const [updatingProducts, setUpdatingProducts] = useState<Set<string>>(new Set());

  const handleStockToggle = async (product: Product, newStockStatus: boolean) => {
    const productIdStr = product.id.toString();
    setUpdatingProducts((prev) => new Set(prev).add(productIdStr));

    try {
      await updateStockMutation.mutateAsync({
        productId: product.id,
        inStock: newStockStatus,
      });
      toast.success(`${product.name} stock status updated to ${newStockStatus ? 'In Stock' : 'Out of Stock'}`);
    } catch (error: any) {
      toast.error(`Failed to update stock: ${error.message || 'Unknown error'}`);
    } finally {
      setUpdatingProducts((prev) => {
        const newSet = new Set(prev);
        newSet.delete(productIdStr);
        return newSet;
      });
    }
  };

  const getCategoryIcon = (category: string) => {
    return category === 'medicine' ? <Pill className="h-5 w-5" /> : <Package className="h-5 w-5" />;
  };

  const getCategoryLabel = (category: string) => {
    return category === 'medicine' ? 'Medicine' : 'Equipment';
  };

  if (isLoading) {
    return (
      <div className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Inventory Management</h1>
          <p className="text-muted-foreground">Manage product stock availability</p>
        </div>
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-6 w-48" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                  <Skeleton className="h-6 w-12" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Inventory Management</h1>
          <p className="text-muted-foreground">Manage product stock availability</p>
        </div>
        <Card>
          <CardContent className="flex min-h-[40vh] items-center justify-center">
            <div className="text-center">
              <Package className="mx-auto h-12 w-12 text-muted-foreground" />
              <p className="mt-4 text-lg text-muted-foreground">No products available</p>
              <p className="text-sm text-muted-foreground">Add products to manage inventory</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Inventory Management</h1>
        <p className="text-muted-foreground">Manage product stock availability</p>
      </div>

      <div className="space-y-4">
        {products.map((product) => {
          const productIdStr = product.id.toString();
          const isUpdating = updatingProducts.has(productIdStr);
          const finalPrice = product.discount
            ? Number(product.price) - Number(product.discount)
            : Number(product.price);

          return (
            <Card key={productIdStr}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        {getCategoryIcon(product.category)}
                      </div>
                      <div>
                        <CardTitle className="text-xl">{product.name}</CardTitle>
                        <CardDescription className="mt-1">
                          {getCategoryLabel(product.category)} • ${(finalPrice / 100).toFixed(2)}
                          {product.discount && (
                            <span className="ml-2 text-xs line-through text-muted-foreground">
                              ${(Number(product.price) / 100).toFixed(2)}
                            </span>
                          )}
                        </CardDescription>
                      </div>
                    </div>
                  </div>
                  <Badge variant={product.inStock ? 'default' : 'secondary'}>
                    {product.inStock ? 'In Stock' : 'Out of Stock'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground line-clamp-2">{product.description}</p>
                  </div>
                  <div className="ml-6 flex items-center space-x-3">
                    <Label htmlFor={`stock-${productIdStr}`} className="text-sm font-medium">
                      Stock Status
                    </Label>
                    <Switch
                      id={`stock-${productIdStr}`}
                      checked={product.inStock}
                      onCheckedChange={(checked) => handleStockToggle(product, checked)}
                      disabled={isUpdating}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
