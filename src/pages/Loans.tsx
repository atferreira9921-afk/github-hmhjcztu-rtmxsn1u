import { useState } from "react";
import { Link } from "react-router-dom";
import { Calculator, Plus, TrendingUp, Calendar, Trash2, Pencil } from "lucide-react";
import { Header } from "@/components/Layout/Header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BottomNavigation from "@/components/Layout/BottomNavigation";
import { useLoans, useCreateLoan, useDeleteLoan } from "@/hooks/useLoans";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loans() {
  const { data: loans, isLoading } = useLoans();
  const createLoan = useCreateLoan();
  const deleteLoan = useDeleteLoan();
  const [loanCalc, setLoanCalc] = useState({
    name: "",
    principal: "",
    rate: "",
    termYears: "",
  });

  const [result, setResult] = useState<{
    monthlyPayment: number;
    totalInterest: number;
    totalAmount: number;
  } | null>(null);

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this loan?")) {
      await deleteLoan.mutateAsync(id);
    }
  };

  const calculateLoan = () => {
    const P = parseFloat(loanCalc.principal);
    const r = parseFloat(loanCalc.rate) / 100 / 12;
    const n = parseFloat(loanCalc.termYears) * 12;

    if (P && r && n) {
      const monthlyPayment = P * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      const totalAmount = monthlyPayment * n;
      const totalInterest = totalAmount - P;

      setResult({
        monthlyPayment,
        totalInterest,
        totalAmount,
      });
    }
  };

  const handleSaveLoan = async () => {
    if (result && loanCalc.name) {
      await createLoan.mutateAsync({
        name: loanCalc.name,
        principal: parseFloat(loanCalc.principal),
        rate_percent: parseFloat(loanCalc.rate),
        term_months: parseFloat(loanCalc.termYears) * 12,
        start_date: new Date().toISOString().split('T')[0],
        monthly_payment: result.monthlyPayment,
        total_interest: result.totalInterest,
        is_simulation: false,
      });
      setLoanCalc({ name: "", principal: "", rate: "", termYears: "" });
      setResult(null);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header title="Loan Planner" />

      <main className="max-w-md mx-auto p-4">
        <Tabs defaultValue="calculator" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="calculator">Calculator</TabsTrigger>
            <TabsTrigger value="saved">Saved Loans</TabsTrigger>
          </TabsList>

          {/* Loan Calculator */}
          <TabsContent value="calculator" className="space-y-6">
            <Card className="p-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <Calculator className="text-primary" size={20} />
                  <h3 className="text-lg font-semibold">Loan Calculator</h3>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Loan Name</Label>
                    <Input
                      id="name"
                      placeholder="House Mortgage"
                      value={loanCalc.name}
                      onChange={(e) => setLoanCalc({ ...loanCalc, name: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="principal">Loan Amount (EUR)</Label>
                    <Input
                      id="principal"
                      type="number"
                      placeholder="250,000"
                      value={loanCalc.principal}
                      onChange={(e) => setLoanCalc({ ...loanCalc, principal: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="rate">Annual Interest Rate (%)</Label>
                    <Input
                      id="rate"
                      type="number"
                      step="0.1"
                      placeholder="3.5"
                      value={loanCalc.rate}
                      onChange={(e) => setLoanCalc({ ...loanCalc, rate: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="term">Loan Term (Years)</Label>
                    <Input
                      id="term"
                      type="number"
                      placeholder="30"
                      value={loanCalc.termYears}
                      onChange={(e) => setLoanCalc({ ...loanCalc, termYears: e.target.value })}
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button onClick={calculateLoan} className="flex-1">
                      Calculate Loan
                    </Button>
                    {result && loanCalc.name && (
                      <Button onClick={handleSaveLoan} variant="secondary" className="flex-1">
                        <Plus size={16} className="mr-2" />
                        Save
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </Card>

            {/* Results */}
            {result && (
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <TrendingUp className="text-success" size={20} />
                  Calculation Results
                </h3>
                
                <div className="grid gap-4">
                  <div className="p-4 bg-primary-light rounded-lg">
                    <p className="text-sm text-muted-foreground">Monthly Payment</p>
                    <p className="text-2xl font-bold text-primary">
                      €{result.monthlyPayment.toFixed(2)}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-secondary rounded-lg">
                      <p className="text-sm text-muted-foreground">Total Interest</p>
                      <p className="text-lg font-semibold text-foreground">
                        €{result.totalInterest.toFixed(2)}
                      </p>
                    </div>
                    
                    <div className="p-4 bg-secondary rounded-lg">
                      <p className="text-sm text-muted-foreground">Total Amount</p>
                      <p className="text-lg font-semibold text-foreground">
                        €{result.totalAmount.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            )}
          </TabsContent>

          {/* Saved Loans */}
          <TabsContent value="saved" className="space-y-4">
            {isLoading ? (
              Array.from({ length: 2 }).map((_, i) => (
                <Card key={i} className="p-6">
                  <Skeleton className="h-24 w-full" />
                </Card>
              ))
            ) : loans && loans.length > 0 ? (
              loans.map((loan) => (
                <Card key={loan.id} className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-foreground">{loan.name}</h3>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleDelete(loan.id)}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Principal</p>
                        <p className="font-semibold">€{Number(loan.principal).toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Rate</p>
                        <p className="font-semibold">{loan.rate_percent}%</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Term</p>
                        <p className="font-semibold">{loan.term_months / 12} years</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Monthly Payment</p>
                        <p className="font-semibold text-primary">€{Number(loan.monthly_payment).toFixed(2)}</p>
                      </div>
                    </div>

                    <div className="p-3 bg-destructive-light rounded-lg">
                      <p className="text-sm text-muted-foreground">Total Interest</p>
                      <p className="font-semibold text-destructive">
                        €{Number(loan.total_interest).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <div className="text-center py-12">
                <Calendar className="mx-auto mb-4 text-muted-foreground" size={48} />
                <p className="text-muted-foreground mb-4">No saved loan scenarios</p>
                <Button variant="outline">
                  Create Your First Loan Scenario
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      <BottomNavigation />
    </div>
  );
}