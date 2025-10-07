import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/contexts/ProfileContext";
import { useToast } from "@/hooks/use-toast";

export function useAccounts() {
  const { user } = useAuth();
  const { selectedUserId, isJointView } = useProfile();
  
  return useQuery({
    queryKey: ["accounts", selectedUserId, isJointView],
    queryFn: async () => {
      if (!user?.id) throw new Error("User not authenticated");
      
      let query = supabase
        .from("accounts")
        .select("*")
        .eq("is_active", true)
        .order("name");
      
      if (isJointView) {
        query = query.not("group_id", "is", null);
      } else if (selectedUserId) {
        query = query.eq("user_id", selectedUserId);
      } else {
        query = query.eq("user_id", user.id);
      }
      
      const { data, error } = await query;
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });
}

export function useCreateAccount() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (accountData: {
      name: string;
      type: "cash" | "checking" | "credit_card" | "investment" | "other" | "savings";
      initial_balance?: number;
      currency?: string;
    }) => {
      if (!user?.id) throw new Error("User not authenticated");
      
      const { data, error } = await supabase
        .from("accounts")
        .insert([{
          name: accountData.name,
          type: accountData.type,
          initial_balance: accountData.initial_balance || 0,
          current_balance: accountData.initial_balance || 0,
          currency: accountData.currency || "EUR",
          user_id: user.id,
        }])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      toast({
        title: "Success",
        description: "Account created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create account",
        variant: "destructive",
      });
    },
  });
}

export function useUpdateAccount() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async ({ id, ...updates }: {
      id: string;
      name?: string;
      type?: "cash" | "checking" | "credit_card" | "investment" | "other" | "savings";
      current_balance?: number;
      currency?: string;
    }) => {
      const { data, error } = await supabase
        .from("accounts")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      toast({
        title: "Success",
        description: "Account updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update account",
        variant: "destructive",
      });
    },
  });
}

export function useDeleteAccount() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("accounts")
        .update({ is_active: false })
        .eq("id", id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      toast({
        title: "Success",
        description: "Account archived successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to archive account",
        variant: "destructive",
      });
    },
  });
}