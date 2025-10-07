import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from "recharts";
import { format, subMonths, startOfMonth } from "date-fns";
import { useRecurringTransactions } from "@/hooks/useRecurringTransactions";
import { Skeleton } from "@/components/ui/skeleton";

interface CashflowChartProps {
  className?: string;
}


const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
        <p className="font-medium text-foreground mb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} className={`text-sm`} style={{ color: entry.color }}>
            {`${entry.name}: €${entry.value.toLocaleString()}`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function CashflowChart({ className }: CashflowChartProps) {
  const { data: recurringIncome, isLoading: incomeLoading } = useRecurringTransactions("income");
  const { data: recurringExpenses, isLoading: expensesLoading } = useRecurringTransactions("expense");

  if (incomeLoading || expensesLoading) {
    return <Skeleton className="h-[320px] w-full" />;
  }

  // Calculate totals from recurring transactions
  const totalMonthlyIncome = recurringIncome?.reduce((sum, item) => sum + parseFloat(item.amount.toString()), 0) || 0;
  const totalMonthlyExpenses = recurringExpenses?.reduce((sum, item) => sum + parseFloat(item.amount.toString()), 0) || 0;

  // Generate data for last 6 months using recurring transactions
  const chartData = Array.from({ length: 6 }, (_, i) => {
    const date = subMonths(startOfMonth(new Date()), 5 - i);
    return {
      month: format(date, "MMM"),
      income: totalMonthlyIncome,
      expenses: totalMonthlyExpenses,
      net: totalMonthlyIncome - totalMonthlyExpenses,
    };
  });

  return (
    <div className={className}>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground">Monthly Cashflow</h3>
        <p className="text-sm text-muted-foreground">
          {totalMonthlyIncome > 0 || totalMonthlyExpenses > 0 
            ? "Based on your recurring income and expenses" 
            : "Set up recurring transactions to see projections"}
        </p>
      </div>
      
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(142 76% 36%)" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="hsl(142 76% 36%)" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="expensesGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(0 84% 60%)" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="hsl(0 84% 60%)" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="netGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(220 91% 55%)" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="hsl(220 91% 55%)" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="month" 
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
            />
            <YAxis 
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickFormatter={(value) => `€${(value / 1000).toFixed(1)}k`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="income"
              name="Income"
              stroke="hsl(142 76% 36%)"
              strokeWidth={2}
              fill="url(#incomeGradient)"
            />
            <Area
              type="monotone"
              dataKey="expenses"
              name="Expenses"
              stroke="hsl(0 84% 60%)"
              strokeWidth={2}
              fill="url(#expensesGradient)"
            />
            <Area
              type="monotone"
              dataKey="net"
              name="Net"
              stroke="hsl(220 91% 55%)"
              strokeWidth={3}
              fill="url(#netGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}