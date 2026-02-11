import { Button } from '@/components/ui/button';
import { Pill, Stethoscope, Grid3x3 } from 'lucide-react';

interface CategoryFilterProps {
  selectedCategory: 'all' | 'medicine' | 'equipment';
  onCategoryChange: (category: 'all' | 'medicine' | 'equipment') => void;
}

export default function CategoryFilter({ selectedCategory, onCategoryChange }: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant={selectedCategory === 'all' ? 'default' : 'outline'}
        size="sm"
        onClick={() => onCategoryChange('all')}
        className="gap-2"
      >
        <Grid3x3 className="h-4 w-4" />
        All Products
      </Button>
      <Button
        variant={selectedCategory === 'medicine' ? 'default' : 'outline'}
        size="sm"
        onClick={() => onCategoryChange('medicine')}
        className="gap-2"
      >
        <Pill className="h-4 w-4" />
        Medicine
      </Button>
      <Button
        variant={selectedCategory === 'equipment' ? 'default' : 'outline'}
        size="sm"
        onClick={() => onCategoryChange('equipment')}
        className="gap-2"
      >
        <Stethoscope className="h-4 w-4" />
        Equipment
      </Button>
    </div>
  );
}
