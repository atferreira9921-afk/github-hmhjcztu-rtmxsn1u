import StatsCard from "@/components/Dashboard/StatsCard";
import CashflowChart from "@/components/Dashboard/CashflowChart";
import NetWorthChart from "@/components/Dashboard/NetWorthChart";
import QuickActions from "@/components/Dashboard/QuickActions";
import AccountBalances from "@/components/Dashboard/AccountBalances";
import BottomNavigation from "@/components/Layout/BottomNavigation";
import { Skeleton } from "@/components/ui/skeleton";
import { Euro, TrendingUp, Wallet, Building } from "lucide-react";
import { useDashboardStats, useUserProfile } from "@/hooks/useDashboardStats";
import { Header } from "@/components/Layout/Header";

const Index = () => {
  const stats = useDashboardStats();
  const { data: profile, isLoading: profileLoading } = useUserProfile();

  const formatCurrency = (amount: number) => {
    return `€${Math.abs(amount).toLocaleString()}`;
  };

  const formatChange = (change: number) => {
    const sign = change > 0 ? "+" : "";
    return `${sign}${change.toFixed(1)}%`;
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header variant="gradient">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">CashControl</h1>
            {profileLoading ? (
              <Skeleton className="h-4 w-32 mt-1 bg-white/20" />
            ) : (
              <p className="text-primary-foreground/80">
                Welcome back, {profile?.name || profile?.email?.split('@')[0] || "User"}
              </p>
            )}
          </div>
          <div className="text-right">
            <p className="text-sm text-primary-foreground/80">Net Worth</p>
            <p className="text-2xl font-bold">
              {formatCurrency(stats.netWorth)}
            </p>
          </div>
        </div>
      </Header>

      {/* Main Content */}
      <main className="max-w-md mx-auto p-4 space-y-6">
        {/* Stats Overview */}
        <div className="grid grid-cols-2 gap-4">
          <StatsCard
            title="Income This Month"
            value={formatCurrency(stats.monthlyIncome)}
            change={{ 
              value: formatChange(stats.incomeChange), 
              type: stats.incomeChange >= 0 ? "increase" : "decrease" 
            }}
            icon={<TrendingUp size={16} />}
            variant="default"
          />
          <StatsCard
            title="Expenses This Month"
            value={formatCurrency(stats.monthlyExpenses)}
            change={{ 
              value: formatChange(Math.abs(stats.expensesChange)), 
              type: stats.expensesChange <= 0 ? "increase" : "decrease" 
            }}
            icon={<Euro size={16} />}
            variant="default"
          />
        </div>

        {/* Quick Actions */}
        <QuickActions />

        {/* Account Balances */}
        <AccountBalances />

        {/* Charts */}
        <div className="space-y-6">
          <div className="bg-card rounded-lg p-6 border">
            <CashflowChart />
          </div>
          
          <div className="bg-card rounded-lg p-6 border">
            <NetWorthChart />
          </div>
        </div>

        {/* Financial Insights */}
        <div className="bg-card rounded-lg p-6 border space-y-4">
          <h3 className="text-lg font-semibold text-foreground">Financial Insights</h3>
          
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-success-light rounded-lg">
              <div className="p-2 bg-success rounded-lg">
                <TrendingUp size={16} className="text-success-foreground" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Great savings trend!</p>
                <p className="text-xs text-muted-foreground">Your net worth increased by €2,700 this month</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-warning-light rounded-lg">
              <div className="p-2 bg-warning rounded-lg">
                <Wallet size={16} className="text-warning-foreground" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Budget reminder</p>
                <p className="text-xs text-muted-foreground">You've spent 78% of your monthly budget</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Navigation */}
      <BottomNavigation />
    </div>
  );
};

export default Index;
