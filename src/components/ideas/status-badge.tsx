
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
  // "yellow-500" and "red-500" are considered light enough for black text.
  // Other colors (like blue-500, green-500, or gray-500) will use white text for better contrast.
  const isLightBg = colorClass.includes("yellow-500") || 
                    colorClass.includes("red-500");
  const textColorClass = isLightBg ? "text-black" : "text-white";

  return (
    <Badge className={cn("font-semibold", colorClass, textColorClass)}>
      {status}
    </Badge>
  );
}
