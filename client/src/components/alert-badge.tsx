import { Badge } from "@/components/ui/badge";
import { AlertCircle, AlertTriangle, Info, XCircle } from "lucide-react";

interface AlertBadgeProps {
  severity: "low" | "medium" | "high" | "critical";
  children: React.ReactNode;
}

const severityConfig = {
  low: {
    variant: "secondary" as const,
    icon: Info,
    label: "منخفض",
  },
  medium: {
    variant: "outline" as const,
    icon: AlertCircle,
    label: "متوسط",
  },
  high: {
    variant: "default" as const,
    icon: AlertTriangle,
    label: "عالي",
  },
  critical: {
    variant: "destructive" as const,
    icon: XCircle,
    label: "حرج",
  },
};

export function AlertBadge({ severity, children }: AlertBadgeProps) {
  const config = severityConfig[severity];
  const Icon = config.icon;

  return (
    <Badge variant={config.variant} className="gap-1.5">
      <Icon className="h-3 w-3" />
      {children}
    </Badge>
  );
}
