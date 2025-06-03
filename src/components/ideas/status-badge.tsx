import type { Status } from '@/types';
import { Badge } from '@/components/ui/badge';
import { STATUS_COLORS } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: Status;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const colorClass = STATUS_COLORS[status] || "bg-gray-400";
  
  // Determine text color based on background lightness.
  // This is a simplified check; a more robust solution might involve HSL calculations.
  const isLightBg = colorClass.includes("yellow") || colorClass.includes("blue-500") || colorClass.includes("green-500");
  const textColorClass = isLightBg ? "text-black" : "text-white";

  return (
    <Badge className={cn("font-semibold", colorClass, textColorClass)}>
      {status}
    </Badge>
  );
}
