import { Badge } from '@/components/ui/badge';
import type { Order } from '../backend';

interface OrderStatusBadgeProps {
  status: Order['status'];
}

export default function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const statusConfig = {
    new_: { label: 'New', variant: 'default' as const },
    confirmed: { label: 'Confirmed', variant: 'secondary' as const },
    shipped: { label: 'Shipped', variant: 'default' as const },
    completed: { label: 'Completed', variant: 'secondary' as const },
    cancelled: { label: 'Cancelled', variant: 'destructive' as const },
  };

  const config = statusConfig[status];

  return <Badge variant={config.variant}>{config.label}</Badge>;
}
