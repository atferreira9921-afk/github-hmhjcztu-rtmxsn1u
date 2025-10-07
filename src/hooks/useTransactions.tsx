import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/contexts/ProfileContext";
import { useToast } from "@/hooks/use-toast";

export function useTransactions(limit?: number) {
  const { user } = useAuth();
  const { selectedUserId, isJointView } = useProfile();
  
  return useQuery({
    queryKey: ["transactions", selectedUserId, isJointView, limit],
    queryFn: async () => {
      if (!user?.id) throw new Error("User not authenticated");
      
      let query = supabase
        .from("transactions")
        .select(`
          *,
          account:accounts(name),
          category:categories(name, color, icon)
        `)
        .order("date", { ascending: false });
      
      if (isJointView) {
        query = query.not("group_id", "is", null);
      } else if (selectedUserId) {
        query = query.eq("user_id", selectedUserId);
      } else {
        query = query.eq("user_id", user.id);
      }
      
      if (limit) {
        query = query.limit(limit);
      }
      
      const { data, error } = await query;
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });
}

export function useCreateTransaction() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (transactionData: {
      amount: number;
      description: string;
      type: "income" | "expense";
      account_id: string;
      category_id?: string;
      date: string;
      notes?: string;
    }) => {
      if (!user?.id) throw new Error("User not authenticated");
      
      const { data, error } = await supabase
        .from("transactions")
        .insert([{
          amount: transactionData.amount,
          description: transactionData.description,
          type: transactionData.type,
          account_id: transactionData.account_id,
          category_id: transactionData.category_id,
          date: transactionData.date,
          notes: transactionData.notes,
          user_id: user.id,
        }])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      toast({
        title: "Success",
        description: "Transaction added successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add transaction",
        variant: "destructive",
      });
    },
  });
}

export function useUpdateTransaction() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async ({ id, ...updates }: {
      id: string;
      amount?: number;
      description?: string;
      type?: "income" | "expense";
      account_id?: string;
      category_id?: string;
      date?: string;
      notes?: string;
    }) => {
      const { data, error } = await supabase
        .from("transactions")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      toast({
        title: "Success",
        description: "Transaction updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update transaction",
        variant: "destructive",
      });
    },
  });
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("transactions")
        .delete()
        .eq("id", id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      toast({
        title: "Success",
        description: "Transaction deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete transaction",
        variant: "destructive",
      });
    },
  });
}