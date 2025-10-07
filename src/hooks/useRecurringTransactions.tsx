import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/contexts/ProfileContext";
import { useToast } from "@/hooks/use-toast";

export function useRecurringTransactions(type?: "income" | "expense") {
  const { user } = useAuth();
  const { selectedUserId, isJointView } = useProfile();
  
  return useQuery({
    queryKey: ["recurring-transactions", selectedUserId, isJointView, type],
    queryFn: async () => {
      if (!user?.id) throw new Error("User not authenticated");
      
      let query = supabase
        .from("recurring_transactions")
        .select(`
          *,
          category:categories(id, name, type, color, icon)
        `)
        .eq("is_active", true)
        .order("description");
      
      if (isJointView) {
        query = query.not("group_id", "is", null);
      } else if (selectedUserId) {
        query = query.eq("user_id", selectedUserId);
      } else {
        query = query.eq("user_id", user.id);
      }
      
      if (type) {
        query = query.eq("category.type", type);
      }
      
      const { data, error } = await query;
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });
}

export function useCreateRecurringTransaction() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (transactionData: {
      description: string;
      amount: number;
      category_id?: string;
      currency?: string;
      day_of_month?: number;
      start_date?: string;
      end_date?: string;
      group_id?: string | null;
    }) => {
      if (!user?.id) throw new Error("User not authenticated");
      
      const { data, error } = await supabase
        .from("recurring_transactions")
        .insert([{
          ...transactionData,
          user_id: user.id,
          currency: transactionData.currency || "EUR",
          day_of_month: transactionData.day_of_month || 1,
        }])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recurring-transactions"] });
      toast({
        title: "Success",
        description: "Recurring transaction created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create recurring transaction",
        variant: "destructive",
      });
    },
  });
}

export function useUpdateRecurringTransaction() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async ({ id, ...updates }: {
      id: string;
      description?: string;
      amount?: number;
      category_id?: string;
      day_of_month?: number;
      start_date?: string;
      end_date?: string;
      is_active?: boolean;
    }) => {
      const { data, error } = await supabase
        .from("recurring_transactions")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recurring-transactions"] });
      toast({
        title: "Success",
        description: "Recurring transaction updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update recurring transaction",
        variant: "destructive",
      });
    },
  });
}

export function useDeleteRecurringTransaction() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("recurring_transactions")
        .delete()
        .eq("id", id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recurring-transactions"] });
      toast({
        title: "Success",
        description: "Recurring transaction deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete recurring transaction",
        variant: "destructive",
      });
    },
  });
}