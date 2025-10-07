import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from "recharts";

const mockNetWorthData = [
  { month: "Jan 2024", netWorth: 125000 },
  { month: "Feb 2024", netWorth: 127800 },
  { month: "Mar 2024", netWorth: 130200 },
  { month: "Apr 2024", netWorth: 132700 },
  { month: "May 2024", netWorth: 135400 },
  { month: "Jun 2024", netWorth: 138200 },
  { month: "Jul 2024", netWorth: 140800 },
  { month: "Aug 2024", netWorth: 143500 },
  { month: "Sep 2024", netWorth: 146200 },
  { month: "Oct 2024", netWorth: 148000 },
  { month: "Nov 2024", netWorth: 150700 },
  { month: "Dec 2024", netWorth: 153400 },
];

interface NetWorthChartProps {
  className?: string;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
        <p className="font-medium text-foreground mb-2">{label}</p>
        <p className="text-sm text-primary">
          Net Worth: €{payload[0].value.toLocaleString()}
        </p>
      </div>
    );
  }
  return null;
};

export default function NetWorthChart({ className }: NetWorthChartProps) {
  return (
    <div className={className}>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground">Net Worth History</h3>
        <p className="text-sm text-muted-foreground">Track your wealth growth over time</p>
      </div>
      
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={mockNetWorthData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="netWorthGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(220 91% 55%)" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="hsl(220 91% 55%)" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="month" 
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tick={{ textAnchor: 'end' }}
              angle={-45}
              height={60}
            />
            <YAxis 
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickFormatter={(value) => `€${(value / 1000).toFixed(0)}k`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey="netWorth"
              stroke="hsl(220 91% 55%)"
              strokeWidth={3}
              dot={{ fill: "hsl(220 91% 55%)", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: "hsl(220 91% 55%)", strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}