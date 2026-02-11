import { useGetOffers } from '../hooks/useQueries';
import ProductCard from '../components/ProductCard';
import { Tag } from 'lucide-react';

export default function OffersPage() {
  const { data: offers, isLoading } = useGetOffers();

  return (
    <div className="container py-8">
      <div className="mb-8">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/20">
            <Tag className="h-6 w-6 text-accent-foreground" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Special Offers</h1>
            <p className="text-muted-foreground">Save big on selected products</p>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="text-center">
            <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <p className="text-muted-foreground">Loading offers...</p>
          </div>
        </div>
      ) : !offers || offers.length === 0 ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="text-center">
            <p className="text-lg text-muted-foreground">No offers available at the moment</p>
            <p className="text-sm text-muted-foreground">Check back soon for great deals!</p>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {offers.map((product) => (
            <ProductCard key={product.id.toString()} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
