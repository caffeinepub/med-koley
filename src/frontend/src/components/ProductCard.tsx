import { Link } from '@tanstack/react-router';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Package } from 'lucide-react';
import type { Product } from '../backend';
import AddToCartButton from './AddToCartButton';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const hasDiscount = product.discount !== undefined && product.discount !== null;
  const originalPrice = Number(product.price);
  const discountAmount = hasDiscount ? Number(product.discount) : 0;
  const finalPrice = originalPrice - discountAmount;
  const discountPercentage = hasDiscount ? Math.round((discountAmount / originalPrice) * 100) : 0;

  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-shadow hover:shadow-lg">
      <Link to="/product/$productId" params={{ productId: product.id.toString() }}>
        <div className="relative aspect-square overflow-hidden bg-muted">
          <div className="flex h-full items-center justify-center">
            <Package className="h-20 w-20 text-muted-foreground/40" />
          </div>
          {hasDiscount && (
            <Badge className="absolute right-2 top-2 bg-accent text-accent-foreground">
              {discountPercentage}% OFF
            </Badge>
          )}
          {!product.inStock && (
            <Badge variant="destructive" className="absolute left-2 top-2">
              Out of Stock
            </Badge>
          )}
        </div>
      </Link>
      <CardContent className="flex-1 p-4">
        <Link to="/product/$productId" params={{ productId: product.id.toString() }}>
          <h3 className="mb-2 line-clamp-2 font-semibold text-foreground transition-colors group-hover:text-primary">
            {product.name}
          </h3>
        </Link>
        <Badge variant="outline" className="mb-3 text-xs">
          {product.category === 'medicine' ? 'Medicine' : 'Equipment'}
        </Badge>
        <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">{product.description}</p>
        <div className="flex items-baseline gap-2">
          {hasDiscount ? (
            <>
              <span className="text-lg font-bold text-foreground">${finalPrice.toFixed(2)}</span>
              <span className="text-sm text-muted-foreground line-through">
                ${originalPrice.toFixed(2)}
              </span>
            </>
          ) : (
            <span className="text-lg font-bold text-foreground">${originalPrice.toFixed(2)}</span>
          )}
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <AddToCartButton product={product} />
      </CardFooter>
    </Card>
  );
}
