import { useState, useMemo } from "react";
import { Pencil, Trash2, Home, Package, Users, User } from "lucide-react";
import { Header } from "@/components/Layout/Header";
import { useAssets, useDeleteAsset, Asset } from "@/hooks/useAssets";
import { CreateAssetDialog } from "@/components/CreateAssetDialog";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import BottomNavigation from "@/components/Layout/BottomNavigation";
import { format } from "date-fns";

export default function Assets() {
  const { data: assets, isLoading } = useAssets();
  const deleteAsset = useDeleteAsset();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  // Get current user ID
  useMemo(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setCurrentUserId(user?.id || null);
    });
  }, []);

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
    }).format(amount);
  };

  const getRoomLabel = (room: string | null) => {
    if (!room) return "—";
    return room.split("_").map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(" ");
  };

  // Calculate totals
  const { personalTotal, sharedTotal, totalValue } = useMemo(() => {
    if (!assets || !currentUserId) return { personalTotal: 0, sharedTotal: 0, totalValue: 0 };
    
    let personal = 0;
    let shared = 0;
    
    assets.forEach((asset) => {
      const value = parseFloat(asset.value.toString());
      const usedBy = asset.used_by_user_ids || [];
      
      // If used by only current user, it's personal
      if (usedBy.length === 1 && usedBy[0] === currentUserId) {
        personal += value;
      } 
      // If used by 2 or more people, it's shared
      else if (usedBy.length >= 2) {
        shared += value;
      }
      // Legacy: if no used_by info but has group_id, consider as shared
      else if (asset.group_id && usedBy.length === 0) {
        shared += value;
      }
      // Legacy: if no used_by info and no group_id, consider as personal
      else if (!asset.group_id && usedBy.length === 0) {
        personal += value;
      }
    });
    
    return { personalTotal: personal, sharedTotal: shared, totalValue: personal + shared };
  }, [assets, currentUserId]);

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header title="Assets">
        <CreateAssetDialog />
      </Header>

      <main className="max-w-md mx-auto p-4 space-y-4">
        <div className="grid grid-cols-1 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Total Asset Value</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-primary">{formatCurrency(totalValue, "EUR")}</p>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Personal Assets
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xl font-bold">{formatCurrency(personalTotal, "EUR")}</p>
                <p className="text-xs text-muted-foreground mt-1">Used by you only</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Shared Assets
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xl font-bold">{formatCurrency(sharedTotal, "EUR")}</p>
                <p className="text-xs text-muted-foreground mt-1">Used by 2+ people</p>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="space-y-3">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="p-4">
                <Skeleton className="h-24 w-full" />
              </Card>
            ))
          ) : assets && assets.length > 0 ? (
            assets.map((asset) => (
              <Card key={asset.id} className="p-4 hover:shadow-md transition-shadow">
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground">{asset.name}</h3>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <Badge variant="outline" className="text-xs">
                          {getRoomLabel(asset.room)}
                        </Badge>
                        {asset.used_by_user_ids && asset.used_by_user_ids.length >= 2 ? (
                          <Badge variant="secondary" className="text-xs">
                            <Users className="h-3 w-3 mr-1" />
                            Used by {asset.used_by_user_ids.length}
                          </Badge>
                        ) : (
                          <Badge className="text-xs">
                            <User className="h-3 w-3 mr-1" />
                            Personal
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {/* TODO: Add edit dialog */}}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteId(asset.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-muted-foreground text-xs">Current Value</p>
                      <p className="font-semibold text-primary">
                        {formatCurrency(parseFloat(asset.value.toString()), asset.currency)}
                      </p>
                    </div>
                    {asset.purchase_value && (
                      <div>
                        <p className="text-muted-foreground text-xs">Purchase Value</p>
                        <p className="font-medium">
                          {formatCurrency(parseFloat(asset.purchase_value.toString()), asset.currency)}
                        </p>
                      </div>
                    )}
                  </div>

                  {asset.purchase_date && (
                    <div className="text-xs text-muted-foreground">
                      Purchased: {format(new Date(asset.purchase_date), "PP")}
                    </div>
                  )}

                  {asset.notes && (
                    <p className="text-sm text-muted-foreground border-t pt-2">
                      {asset.notes}
                    </p>
                  )}
                </div>
              </Card>
            ))
          ) : (
            <Card className="p-8">
              <div className="text-center space-y-2">
                <Package className="h-12 w-12 mx-auto text-muted-foreground" />
                <p className="text-muted-foreground">
                  No assets yet. Add your first household asset to get started!
                </p>
              </div>
            </Card>
          )}
        </div>
      </main>

      <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Asset</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this asset? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteId) {
                  deleteAsset.mutate(deleteId);
                  setDeleteId(null);
                }
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <BottomNavigation />
    </div>
  );
}
