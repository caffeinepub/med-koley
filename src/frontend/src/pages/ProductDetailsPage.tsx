import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetProduct } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Package } from 'lucide-react';
import AddToCartButton from '../components/AddToCartButton';

export default function ProductDetailsPage() {
  const { productId } = useParams({ from: '/product/$productId' });
  const navigate = useNavigate();
  const { data: product, isLoading } = useGetProduct(productId);

  if (isLoading) {
    return (
      <div className="container flex min-h-[60vh] items-center justify-center py-12">
        <div className="text-center">
          <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground">Loading product...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container flex min-h-[60vh] items-center justify-center py-12">
        <div className="text-center">
          <p className="text-lg text-muted-foreground">Product not found</p>
          <Button onClick={() => navigate({ to: '/catalog' })} className="mt-4">
            Back to Catalog
          </Button>
        </div>
      </div>
    );
  }

  const hasDiscount = product.discount !== undefined && product.discount !== null;
  const originalPrice = Number(product.price);
  const discountAmount = hasDiscount ? Number(product.discount) : 0;
  const finalPrice = originalPrice - discountAmount;
  const discountPercentage = hasDiscount ? Math.round((discountAmount / originalPrice) * 100) : 0;

  return (
    <div className="container py-8">
      <Button
        variant="ghost"
        onClick={() => navigate({ to: '/catalog' })}
        className="mb-6 gap-2"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Catalog
      </Button>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Product Image */}
        <Card>
          <CardContent className="p-0">
            <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
              <div className="flex h-full items-center justify-center">
                <Package className="h-32 w-32 text-muted-foreground/40" />
              </div>
              {hasDiscount && (
                <Badge className="absolute right-4 top-4 bg-accent text-accent-foreground">
                  {discountPercentage}% OFF
                </Badge>
              )}
              {!product.inStock && (
                <Badge variant="destructive" className="absolute left-4 top-4">
                  Out of Stock
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <Badge variant="outline" className="mb-3">
              {product.category === 'medicine' ? 'Medicine' : 'Equipment'}
            </Badge>
            <h1 className="mb-4 text-3xl font-bold text-foreground">{product.name}</h1>
            <p className="text-muted-foreground">{product.description}</p>
          </div>

          <Separator />

          <div>
            <h3 className="mb-2 text-sm font-medium text-muted-foreground">Price</h3>
            <div className="flex items-baseline gap-3">
              {hasDiscount ? (
                <>
                  <span className="text-3xl font-bold text-foreground">${finalPrice.toFixed(2)}</span>
                  <span className="text-xl text-muted-foreground line-through">
                    ${originalPrice.toFixed(2)}
                  </span>
                  <Badge className="bg-accent text-accent-foreground">
                    Save ${discountAmount.toFixed(2)}
                  </Badge>
                </>
              ) : (
                <span className="text-3xl font-bold text-foreground">${originalPrice.toFixed(2)}</span>
              )}
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="mb-2 text-sm font-medium text-muted-foreground">Availability</h3>
            <Badge variant={product.inStock ? 'secondary' : 'destructive'}>
              {product.inStock ? 'In Stock' : 'Out of Stock'}
            </Badge>
          </div>

          <div className="pt-4">
            <AddToCartButton product={product} />
          </div>
        </div>
      </div>
    </div>
  );
}
