import { ReactNode } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string;
  change?: {
    value: string;
    type: "increase" | "decrease" | "neutral";
  };
  icon?: ReactNode;
  variant?: "default" | "success" | "warning" | "destructive";
  className?: string;
}

const variantClasses = {
  default: "bg-card hover:bg-card-hover",
  success: "bg-success-light border-success/20",
  warning: "bg-warning-light border-warning/20", 
  destructive: "bg-destructive-light border-destructive/20",
};

const changeClasses = {
  increase: "text-success",
  decrease: "text-destructive",
  neutral: "text-muted-foreground",
};

export default function StatsCard({ 
  title, 
  value, 
  change, 
  icon, 
  variant = "default",
  className 
}: StatsCardProps) {
  return (
    <div className={cn(
      "p-6 rounded-lg border shadow-sm transition-colors",
      variantClasses[variant],
      className
    )}>
      <div className="flex items-start justify-between">
        <div className="space-y-2 flex-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-foreground">{value}</span>
            {icon && (
              <div className="text-muted-foreground">
                {icon}
              </div>
            )}
          </div>
          {change && (
            <div className={cn(
              "flex items-center gap-1 text-sm font-medium",
              changeClasses[change.type]
            )}>
              {change.type === "increase" && <TrendingUp size={16} />}
              {change.type === "decrease" && <TrendingDown size={16} />}
              <span>{change.value}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}