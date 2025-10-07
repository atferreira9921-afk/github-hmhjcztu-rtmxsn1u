import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/contexts/ProfileContext";
import { useToast } from "@/hooks/use-toast";

export interface MonthlySnapshot {
  id: string;
  user_id: string;
  group_id: string | null;
  snapshot_date: string;
  total_cash: number;
  total_assets: number;
  total_debts: number;
  cash_flow: number;
  total_money: number;
  net_income_after_taxes: number;
  created_at: string;
  updated_at: string;
}

export function useMonthlySnapshots() {
  const { user } = useAuth();
  const { selectedUserId, isJointView } = useProfile();

  return useQuery({
    queryKey: ["monthly-snapshots", selectedUserId, isJointView],
    queryFn: async () => {
      if (!user?.id) throw new Error("User not authenticated");

      let query = supabase
        .from("monthly_snapshots")
        .select("*")
        .order("snapshot_date", { ascending: false });

      if (isJointView) {
        query = query.not("group_id", "is", null);
      } else if (selectedUserId) {
        query = query.eq("user_id", selectedUserId).is("group_id", null);
      } else {
        query = query.eq("user_id", user.id).is("group_id", null);
      }

      const { data, error } = await query;

      if (error) throw error;
      return (data || []) as MonthlySnapshot[];
    },
    enabled: !!user?.id,
  });
}

export function useCreateMonthlySnapshot() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (snapshotData: {
      snapshot_date: string;
      total_cash: number;
      total_assets: number;
      total_debts: number;
      cash_flow: number;
      total_money: number;
      net_income_after_taxes?: number;
      group_id?: string | null;
    }) => {
      if (!user?.id) throw new Error("User not authenticated");

      const { data, error } = await supabase
        .from("monthly_snapshots")
        .insert([{
          user_id: user.id,
          snapshot_date: snapshotData.snapshot_date,
          total_cash: snapshotData.total_cash,
          total_assets: snapshotData.total_assets,
          total_debts: snapshotData.total_debts,
          cash_flow: snapshotData.cash_flow,
          total_money: snapshotData.total_money,
          net_income_after_taxes: snapshotData.net_income_after_taxes || 0,
          group_id: snapshotData.group_id || null,
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["monthly-snapshots"] });
      toast({
        title: "Success",
        description: "Monthly snapshot saved successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save monthly snapshot",
        variant: "destructive",
      });
    },
  });
}

export function useUpdateMonthlySnapshot() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...updates }: {
      id: string;
      total_cash?: number;
      total_assets?: number;
      total_debts?: number;
      cash_flow?: number;
      total_money?: number;
      net_income_after_taxes?: number;
    }) => {
      const { data, error } = await supabase
        .from("monthly_snapshots")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["monthly-snapshots"] });
      toast({
        title: "Success",
        description: "Snapshot updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update snapshot",
        variant: "destructive",
      });
    },
  });
}

export function useDeleteMonthlySnapshot() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("monthly_snapshots")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["monthly-snapshots"] });
      toast({
        title: "Success",
        description: "Snapshot deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete snapshot",
        variant: "destructive",
      });
    },
  });
}
