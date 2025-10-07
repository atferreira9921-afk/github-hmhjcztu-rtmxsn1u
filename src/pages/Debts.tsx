import { CreditCard, AlertCircle, Calendar } from "lucide-react";
import { Header } from "@/components/Layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import BottomNavigation from "@/components/Layout/BottomNavigation";
import { useLoans } from "@/hooks/useLoans";
import { Skeleton } from "@/components/ui/skeleton";
import { format, differenceInMonths } from "date-fns";

export default function Debts() {
  const { data: loans, isLoading } = useLoans();

  // Filter only non-simulation loans (actual debts)
  const activeDebts = loans?.filter(loan => !loan.is_simulation) || [];
  const totalDebt = activeDebts.reduce((sum, loan) => sum + parseFloat(loan.principal.toString()), 0);

  const calculateRemainingBalance = (loan: any) => {
    const startDate = new Date(loan.start_date);
    const monthsPassed = differenceInMonths(new Date(), startDate);
    const monthlyPayment = parseFloat(loan.monthly_payment.toString());
    const principal = parseFloat(loan.principal.toString());
    const ratePerMonth = parseFloat(loan.rate_percent.toString()) / 100 / 12;

    // Calculate remaining balance using amortization formula
    const totalMonths = loan.term_months;
    if (monthsPassed >= totalMonths) return 0;

    const remaining = principal * Math.pow(1 + ratePerMonth, monthsPassed) - 
                     monthlyPayment * ((Math.pow(1 + ratePerMonth, monthsPassed) - 1) / ratePerMonth);
    
    return Math.max(0, remaining);
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header title="Active Debts" subtitle="Track your loan obligations" />

      <main className="max-w-md mx-auto p-4 space-y-6">
        {/* Total Debt Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-destructive" />
              Total Outstanding Debt
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-destructive">
              €{totalDebt.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {activeDebts.length} active {activeDebts.length === 1 ? 'loan' : 'loans'}
            </p>
          </CardContent>
        </Card>

        {/* Active Debts List */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">Active Loans</h3>
          
          {isLoading ? (
            Array.from({ length: 2 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <Skeleton className="h-32 w-full" />
                </CardContent>
              </Card>
            ))
          ) : activeDebts.length > 0 ? (
            activeDebts.map((loan) => {
              const startDate = new Date(loan.start_date);
              const monthsPassed = differenceInMonths(new Date(), startDate);
              const remainingBalance = calculateRemainingBalance(loan);
              const initialPrincipal = parseFloat(loan.principal.toString());
              const progress = Math.max(0, ((initialPrincipal - remainingBalance) / initialPrincipal) * 100);
              const monthsRemaining = Math.max(0, loan.term_months - monthsPassed);

              return (
                <Card key={loan.id}>
                  <CardContent className="p-6 space-y-4">
                    <div>
                      <h4 className="text-lg font-semibold text-foreground">{loan.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        Started {format(startDate, "MMM yyyy")}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Remaining Balance</span>
                        <span className="font-semibold text-destructive">
                          €{remainingBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>
                      <Progress value={progress} className="h-2" />
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{progress.toFixed(1)}% paid</span>
                        <span>{monthsRemaining} months left</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-2 border-t">
                      <div>
                        <p className="text-xs text-muted-foreground">Original Amount</p>
                        <p className="font-semibold">
                          €{initialPrincipal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Monthly Payment</p>
                        <p className="font-semibold text-primary">
                          €{parseFloat(loan.monthly_payment.toString()).toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Interest Rate</p>
                        <p className="font-semibold">{loan.rate_percent}%</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Total Interest</p>
                        <p className="font-semibold text-warning">
                          €{parseFloat(loan.total_interest.toString()).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <Card>
              <CardContent className="p-12 text-center space-y-4">
                <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground" />
                <div>
                  <p className="text-muted-foreground font-medium">No active debts</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Create a loan in the Loan Planner to track your debts
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      <BottomNavigation />
    </div>
  );
}