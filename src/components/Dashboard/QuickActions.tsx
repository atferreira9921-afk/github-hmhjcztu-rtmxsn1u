import { Link } from "react-router-dom";
import { Plus, Minus, ArrowUpDown, Calculator, Download, TrendingUp, TrendingDown, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";

const quickActions = [
  {
    id: "add-income",
    label: "Add Income",
    href: "/add-transaction?type=income",
    icon: Plus,
    variant: "success" as const,
  },
  {
    id: "add-expense",
    label: "Add Expense", 
    href: "/add-transaction?type=expense",
    icon: Minus,
    variant: "destructive" as const,
  },
  {
    id: "recurring-income",
    label: "Recurring Income",
    href: "/recurring-income",
    icon: TrendingUp,
    variant: "default" as const,
  },
  {
    id: "recurring-expenses",
    label: "Recurring Expenses",
    href: "/recurring-expenses",
    icon: TrendingDown,
    variant: "default" as const,
  },
  {
    id: "debts",
    label: "Debts",
    href: "/debts",
    icon: CreditCard,
    variant: "outline" as const,
  },
];

export default function QuickActions() {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-foreground">Quick Actions</h3>
      
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {quickActions.map((action) => {
          const Icon = action.icon;
          
          return (
            <Button
              key={action.id}
              variant={action.variant}
              size="lg"
              className="h-auto p-4 flex-col gap-2"
              asChild
            >
              <Link to={action.href}>
                <Icon size={24} />
                <span className="text-sm font-medium">{action.label}</span>
              </Link>
            </Button>
          );
        })}
      </div>
    </div>
  );
}