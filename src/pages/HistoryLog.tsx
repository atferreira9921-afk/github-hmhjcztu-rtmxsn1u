import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useMonthlySnapshots, useCreateMonthlySnapshot, useUpdateMonthlySnapshot, useDeleteMonthlySnapshot, MonthlySnapshot } from "@/hooks/useMonthlySnapshots";
import { useAccounts } from "@/hooks/useAccounts";
import { useAssets } from "@/hooks/useAssets";
import { useLoans } from "@/hooks/useLoans";
import { useTransactions } from "@/hooks/useTransactions";
import { Pencil, Trash2, Plus, Save } from "lucide-react";
import { format, startOfMonth, subMonths } from "date-fns";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function HistoryLog() {
  const { data: snapshots, isLoading } = useMonthlySnapshots();
  const { data: accounts } = useAccounts();
  const { data: assets } = useAssets();
  const { data: loans } = useLoans();
  const { data: transactions } = useTransactions();
  const createSnapshot = useCreateMonthlySnapshot();
  const updateSnapshot = useUpdateMonthlySnapshot();
  const deleteSnapshot = useDeleteMonthlySnapshot();

  const [editingSnapshot, setEditingSnapshot] = useState<MonthlySnapshot | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAddingOlder, setIsAddingOlder] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>(format(startOfMonth(new Date()), "yyyy-MM-dd"));

  const currentStats = useMemo(() => {
    const totalCash = accounts?.reduce((sum, acc) => sum + Number(acc.current_balance || 0), 0) || 0;
    const totalAssets = assets?.filter(a => a.type === "asset").reduce((sum, a) => sum + Number(a.value || 0), 0) || 0;
    const totalDebts = loans?.filter(l => !l.is_simulation).reduce((sum, l) => sum + Number(l.principal || 0), 0) || 0;

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthlyTransactions = transactions?.filter(t => {
      const date = new Date(t.date);
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    }) || [];

    const income = monthlyTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + Number(t.amount), 0);
    const expenses = Math.abs(monthlyTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + Number(t.amount), 0));
    const cashFlow = income - expenses;

    const liquidAssets = assets?.filter(a => a.type === "asset" && a.is_liquid).reduce((sum, a) => sum + Number(a.value || 0), 0) || 0;
    const totalMoney = totalCash + liquidAssets;

    return {
      totalCash,
      totalAssets,
      totalDebts,
      cashFlow,
      totalMoney,
    };
  }, [accounts, assets, loans, transactions]);

  const handleSaveCurrentState = () => {
    createSnapshot.mutate({
      snapshot_date: format(startOfMonth(new Date()), "yyyy-MM-dd"),
      ...currentStats,
      net_income_after_taxes: 0,
    });
  };

  const handleSaveOlderState = () => {
    createSnapshot.mutate({
      snapshot_date: selectedDate,
      total_cash: 0,
      total_assets: 0,
      total_debts: 0,
      cash_flow: 0,
      total_money: 0,
      net_income_after_taxes: 0,
    });
    setIsAddingOlder(false);
  };

  const handleEdit = (snapshot: MonthlySnapshot) => {
    setEditingSnapshot(snapshot);
    setIsDialogOpen(true);
  };

  const handleSaveEdit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingSnapshot) return;

    const formData = new FormData(e.currentTarget);
    updateSnapshot.mutate({
      id: editingSnapshot.id,
      total_cash: Number(formData.get("total_cash")),
      total_assets: Number(formData.get("total_assets")),
      total_debts: Number(formData.get("total_debts")),
      cash_flow: Number(formData.get("cash_flow")),
      total_money: Number(formData.get("total_money")),
      net_income_after_taxes: Number(formData.get("net_income_after_taxes")),
    });
    setIsDialogOpen(false);
    setEditingSnapshot(null);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this snapshot?")) {
      deleteSnapshot.mutate(id);
    }
  };

  const generateOlderMonths = () => {
    const months = [];
    for (let i = 1; i <= 24; i++) {
      const date = startOfMonth(subMonths(new Date(), i));
      months.push({
        value: format(date, "yyyy-MM-dd"),
        label: format(date, "MMMM yyyy"),
      });
    }
    return months;
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'EUR',
    }).format(value);
  };

  if (isLoading) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">History Log</h1>
          <p className="text-muted-foreground mt-1">
            Track your monthly financial snapshots over time
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setIsAddingOlder(true)} variant="outline">
            <Plus className="mr-2 h-4 w-4" />
            Add Older Data
          </Button>
          <Button onClick={handleSaveCurrentState}>
            <Save className="mr-2 h-4 w-4" />
            Save Current State
          </Button>
        </div>
      </div>

      {isAddingOlder && (
        <Card>
          <CardHeader>
            <CardTitle>Add Older Monthly Data</CardTitle>
            <CardDescription>Select a past month to manually add data</CardDescription>
          </CardHeader>
          <CardContent className="flex gap-4 items-end">
            <div className="flex-1">
              <Label htmlFor="month-select">Select Month</Label>
              <Select value={selectedDate} onValueChange={setSelectedDate}>
                <SelectTrigger id="month-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {generateOlderMonths().map((month) => (
                    <SelectItem key={month.value} value={month.value}>
                      {month.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleSaveOlderState}>Add Entry</Button>
            <Button variant="outline" onClick={() => setIsAddingOlder(false)}>Cancel</Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Monthly Snapshots</CardTitle>
          <CardDescription>
            Each row represents the financial state on the first day of the month
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Total Cash</TableHead>
                  <TableHead className="text-right">Total Assets</TableHead>
                  <TableHead className="text-right">Total Debts</TableHead>
                  <TableHead className="text-right">Cash Flow</TableHead>
                  <TableHead className="text-right">Total Money</TableHead>
                  <TableHead className="text-right">Net Income (After Tax)</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {snapshots?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground">
                      No snapshots yet. Save your current state to get started!
                    </TableCell>
                  </TableRow>
                ) : (
                  snapshots?.map((snapshot) => (
                    <TableRow key={snapshot.id}>
                      <TableCell className="font-medium">
                        {format(new Date(snapshot.snapshot_date), "MMM dd, yyyy")}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(Number(snapshot.total_cash))}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(Number(snapshot.total_assets))}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(Number(snapshot.total_debts))}
                      </TableCell>
                      <TableCell className="text-right">
                        <span className={Number(snapshot.cash_flow) >= 0 ? "text-green-600" : "text-red-600"}>
                          {formatCurrency(Number(snapshot.cash_flow))}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(Number(snapshot.total_money))}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(Number(snapshot.net_income_after_taxes))}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(snapshot)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(snapshot.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Snapshot</DialogTitle>
            <DialogDescription>
              Update the values for {editingSnapshot && format(new Date(editingSnapshot.snapshot_date), "MMMM yyyy")}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveEdit}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="total_cash">Total Cash</Label>
                  <Input
                    id="total_cash"
                    name="total_cash"
                    type="number"
                    step="0.01"
                    defaultValue={editingSnapshot?.total_cash}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="total_assets">Total Assets</Label>
                  <Input
                    id="total_assets"
                    name="total_assets"
                    type="number"
                    step="0.01"
                    defaultValue={editingSnapshot?.total_assets}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="total_debts">Total Debts</Label>
                  <Input
                    id="total_debts"
                    name="total_debts"
                    type="number"
                    step="0.01"
                    defaultValue={editingSnapshot?.total_debts}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="cash_flow">Cash Flow</Label>
                  <Input
                    id="cash_flow"
                    name="cash_flow"
                    type="number"
                    step="0.01"
                    defaultValue={editingSnapshot?.cash_flow}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="total_money">Total Money</Label>
                  <Input
                    id="total_money"
                    name="total_money"
                    type="number"
                    step="0.01"
                    defaultValue={editingSnapshot?.total_money}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="net_income_after_taxes">Net Income After Taxes</Label>
                  <Input
                    id="net_income_after_taxes"
                    name="net_income_after_taxes"
                    type="number"
                    step="0.01"
                    defaultValue={editingSnapshot?.net_income_after_taxes}
                    required
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
