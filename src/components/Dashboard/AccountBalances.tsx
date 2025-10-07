import { useState } from "react";
import { Building2, Plus, Pencil, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAccounts, useDeleteAccount } from "@/hooks/useAccounts";
import { Skeleton } from "@/components/ui/skeleton";
import { CreateAccountDialog } from "@/components/CreateAccountDialog";
import { EditAccountDialog } from "@/components/EditAccountDialog";

export default function AccountBalances() {
  const { data: accounts, isLoading } = useAccounts();
  const deleteAccount = useDeleteAccount();
  const [editingAccount, setEditingAccount] = useState<any>(null);

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to archive this account?")) {
      await deleteAccount.mutateAsync(id);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground">Account Balances</h3>
        <CreateAccountDialog>
          <Button variant="outline" size="sm">
            <Plus size={16} />
            Add Account
          </Button>
        </CreateAccountDialog>
      </div>

      <div className="space-y-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="p-4">
              <Skeleton className="h-16 w-full" />
            </Card>
          ))
        ) : (
          accounts?.map((account) => (
            <Card key={account.id} className="p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 flex-1">
                  <div className="p-2 bg-secondary rounded-lg">
                    <Building2 size={20} className="text-secondary-foreground" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{account.name}</p>
                    <p className="text-sm text-muted-foreground capitalize">{account.type.replace('_', ' ')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-lg font-semibold text-foreground">
                    €{Number(account.current_balance).toFixed(2)}
                  </p>
                  <div className="flex flex-col gap-1">
                    <Button size="sm" variant="ghost" onClick={() => setEditingAccount(account)}>
                      <Pencil size={14} />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => handleDelete(account.id)}>
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {editingAccount && (
        <EditAccountDialog
          account={editingAccount}
          open={!!editingAccount}
          onOpenChange={(open) => !open && setEditingAccount(null)}
        />
      )}
    </div>
  );
}
