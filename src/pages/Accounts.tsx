import { useState } from "react";
import { Plus, Wallet, TrendingUp, CreditCard, Landmark, Coins, MoveHorizontal as MoreHorizontal, CreditCard as Edit, Trash2 } from "lucide-react";
import { Header } from "@/components/Layout/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import BottomNavigation from "@/components/Layout/BottomNavigation";
import { useAccounts, useDeleteAccount } from "@/hooks/useAccounts";
import { CreateAccountDialog } from "@/components/CreateAccountDialog";
import { EditAccountDialog } from "@/components/EditAccountDialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const accountTypeIcons = {
  checking: Wallet,
  savings: Landmark,
  credit_card: CreditCard,
  investment: TrendingUp,
  cash: Coins,
  other: MoreHorizontal,
};

const accountTypeLabels = {
  checking: "Checking",
  savings: "Savings",
  credit_card: "Credit Card",
  investment: "Investment",
  cash: "Cash",
  other: "Other",
};

export default function Accounts() {
  const { data: accounts, isLoading } = useAccounts();
  const deleteAccount = useDeleteAccount();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<any>(null);
  const [deletingAccountId, setDeletingAccountId] = useState<string | null>(null);

  const handleDelete = async () => {
    if (deletingAccountId) {
      await deleteAccount.mutateAsync(deletingAccountId);
      setDeletingAccountId(null);
    }
  };

  const groupedAccounts = accounts?.reduce((acc, account) => {
    const type = account.type || "other";
    if (!acc[type]) {
      acc[type] = [];
    }
    acc[type].push(account);
    return acc;
  }, {} as Record<string, typeof accounts>);

  const totalBalance = accounts?.reduce((sum, account) => {
    return sum + (parseFloat(account.current_balance?.toString() || "0"));
  }, 0) || 0;

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header title="Accounts" subtitle="Manage your money allocation">
        <Button onClick={() => setIsCreateDialogOpen(true)} size="lg">
          <Plus className="mr-2 h-5 w-5" />
          Add Account
        </Button>
      </Header>
      
      <div className="max-w-4xl mx-auto p-4 space-y-6">

        <Card>
          <CardHeader>
            <CardTitle>Total Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {totalBalance.toLocaleString("en-US", {
                style: "currency",
                currency: "EUR",
              })}
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Across {accounts?.length || 0} accounts
            </p>
          </CardContent>
        </Card>

        {isLoading ? (
          <div className="text-center py-8">Loading accounts...</div>
        ) : accounts?.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Wallet className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No accounts yet</h3>
              <p className="text-muted-foreground text-center mb-4">
                Start by adding your first account to track your finances
              </p>
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add Your First Account
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedAccounts || {}).map(([type, typeAccounts]) => {
              const Icon = accountTypeIcons[type as keyof typeof accountTypeIcons];
              const label = accountTypeLabels[type as keyof typeof accountTypeLabels];

              return (
                <div key={type} className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Icon className="h-5 w-5 text-muted-foreground" />
                    <h2 className="text-xl font-semibold">{label}</h2>
                    <Badge variant="secondary">{typeAccounts.length}</Badge>
                  </div>

                  <div className="grid gap-3 md:grid-cols-2">
                    {typeAccounts.map((account) => (
                      <Card key={account.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-3">
                            <div className="flex-1">
                              <h3 className="font-semibold text-lg">{account.name}</h3>
                              <p className="text-sm text-muted-foreground">
                                {account.currency}
                              </p>
                            </div>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => setEditingAccount(account)}>
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => setDeletingAccountId(account.id)}
                                  className="text-destructive"
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>

                          <div className="space-y-1">
                            <div className="text-2xl font-bold">
                              {parseFloat(account.current_balance?.toString() || "0").toLocaleString("en-US", {
                                style: "currency",
                                currency: account.currency,
                              })}
                            </div>
                            {!account.is_active && (
                              <Badge variant="secondary">Inactive</Badge>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <CreateAccountDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
      />

      {editingAccount && (
        <EditAccountDialog
          account={editingAccount}
          open={!!editingAccount}
          onOpenChange={(open) => !open && setEditingAccount(null)}
        />
      )}

      <AlertDialog open={!!deletingAccountId} onOpenChange={() => setDeletingAccountId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Account</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this account? This action cannot be undone and will also delete all transactions associated with this account.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <BottomNavigation />
    </div>
  );
}
