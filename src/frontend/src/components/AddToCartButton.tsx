import { Button } from '@/components/ui/button';
import { ShoppingCart } from 'lucide-react';
import { useAddToCart } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { toast } from 'sonner';
import type { Product } from '../backend';

interface AddToCartButtonProps {
  product: Product;
  quantity?: number;
}

export default function AddToCartButton({ product, quantity = 1 }: AddToCartButtonProps) {
  const { identity, login } = useInternetIdentity();
  const addToCart = useAddToCart();

  const isAuthenticated = !!identity && !identity.getPrincipal().isAnonymous();

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      login();
      return;
    }

    if (!product.inStock) {
      toast.error('This product is out of stock');
      return;
    }

    try {
      await addToCart.mutateAsync({
        productId: product.id,
        quantity: BigInt(quantity),
      });
      toast.success(`${product.name} added to cart!`);
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error('Failed to add to cart. Please try again.');
    }
  };

  return (
    <Button
      onClick={handleAddToCart}
      disabled={!product.inStock || addToCart.isPending}
      className="w-full gap-2"
      variant={product.inStock ? 'default' : 'secondary'}
    >
      <ShoppingCart className="h-4 w-4" />
      {addToCart.isPending ? 'Adding...' : product.inStock ? 'Add to Cart' : 'Out of Stock'}
    </Button>
  );
}
