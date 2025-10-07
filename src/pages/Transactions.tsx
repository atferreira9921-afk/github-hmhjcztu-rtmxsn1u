import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, Filter, TrendingUp, TrendingDown, Calendar, Pencil, Trash2 } from "lucide-react";
import { Header } from "@/components/Layout/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import BottomNavigation from "@/components/Layout/BottomNavigation";
import { useTransactions, useDeleteTransaction } from "@/hooks/useTransactions";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import EditTransactionDialog from "@/components/EditTransactionDialog";
import CategoryManagementDialog from "@/components/CategoryManagementDialog";

export default function Transactions() {
  const { data: transactions, isLoading } = useTransactions();
  const deleteTransaction = useDeleteTransaction();
  const [editingTransaction, setEditingTransaction] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredTransactions = transactions?.filter((t) =>
    t.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this transaction?")) {
      await deleteTransaction.mutateAsync(id);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header title="Transactions">
        <div className="flex gap-2">
          <CategoryManagementDialog />
          <Button asChild size="sm">
            <Link to="/add-transaction">
              <Plus size={16} />
              Add New
            </Link>
          </Button>
        </div>
      </Header>

      <main className="max-w-md mx-auto p-4 space-y-4">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
            <Input 
              placeholder="Search transactions..." 
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button variant="outline" size="icon">
            <Filter size={16} />
          </Button>
        </div>

        <div className="space-y-3">
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <Card key={i} className="p-4">
                <Skeleton className="h-20 w-full" />
              </Card>
            ))
          ) : (
            filteredTransactions?.map((transaction) => (
              <Card key={transaction.id} className="p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className={`p-2 rounded-lg ${
                      transaction.type === "income" 
                        ? "bg-success-light text-success" 
                        : "bg-destructive-light text-destructive"
                    }`}>
                      {transaction.type === "income" ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate">{transaction.description}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Calendar size={12} />
                        <span>{format(new Date(transaction.date), "MMM dd, yyyy")}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <p className={`text-lg font-semibold ${
                      transaction.type === "income" ? "text-success" : "text-destructive"
                    }`}>
                      {transaction.type === "income" ? "+" : "-"}€{Math.abs(Number(transaction.amount)).toFixed(2)}
                    </p>
                    <div className="flex flex-col gap-1">
                      <Button size="sm" variant="ghost" onClick={() => setEditingTransaction(transaction)}>
                        <Pencil size={14} />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(transaction.id)}>
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </main>

      {editingTransaction && (
        <EditTransactionDialog
          transaction={editingTransaction}
          open={!!editingTransaction}
          onOpenChange={(open) => !open && setEditingTransaction(null)}
        />
      )}

      <BottomNavigation />
    </div>
  );
}
