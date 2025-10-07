import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useTransactions } from "@/hooks/useTransactions";
import { useAccounts } from "@/hooks/useAccounts";
import { useLoans } from "@/hooks/useLoans";
import { useMemo } from "react";
import { useToast } from "@/hooks/use-toast";

export function useDashboardStats() {
  const { user } = useAuth();
  const { data: transactions } = useTransactions();
  const { data: accounts } = useAccounts();
  const { data: loans } = useLoans();

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const stats = useMemo(() => {
    if (!transactions || !accounts) {
      return {
        monthlyIncome: 0,
        monthlyExpenses: 0,
        netWorth: 0,
        incomeChange: 0,
        expensesChange: 0,
      };
    }

    // Calculate account balances
    const totalAccountBalance = accounts.reduce((total, account) => {
      return total + (Number(account.current_balance) || 0);
    }, 0);

    // Calculate total active debts (non-simulation loans)
    const totalDebts = loans
      ?.filter(loan => !loan.is_simulation)
      .reduce((sum, loan) => sum + parseFloat(loan.principal.toString()), 0) || 0;

    // Net worth = Assets (account balances) - Debts
    const netWorth = totalAccountBalance - totalDebts;

    // Filter transactions for current month
    const currentMonthTransactions = transactions.filter(transaction => {
      const transactionDate = new Date(transaction.date);
      return transactionDate.getMonth() === currentMonth && 
             transactionDate.getFullYear() === currentYear;
    });

    // Filter transactions for previous month
    const previousMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const previousYear = currentMonth === 0 ? currentYear - 1 : currentYear;
    
    const previousMonthTransactions = transactions.filter(transaction => {
      const transactionDate = new Date(transaction.date);
      return transactionDate.getMonth() === previousMonth && 
             transactionDate.getFullYear() === previousYear;
    });

    // Calculate current month totals
    const monthlyIncome = currentMonthTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const monthlyExpenses = Math.abs(currentMonthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount), 0));

    // Calculate previous month totals for comparison
    const previousIncome = previousMonthTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const previousExpenses = Math.abs(previousMonthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount), 0));

    // Calculate percentage changes
    const incomeChange = previousIncome > 0 
      ? ((monthlyIncome - previousIncome) / previousIncome) * 100
      : 0;

    const expensesChange = previousExpenses > 0
      ? ((monthlyExpenses - previousExpenses) / previousExpenses) * 100
      : 0;

    return {
      monthlyIncome,
      monthlyExpenses,
      netWorth,
      incomeChange,
      expensesChange,
    };
  }, [transactions, accounts, loans, currentMonth, currentYear]);

  return stats;
}

export function useUserProfile() {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      if (!user?.id) throw new Error("User not authenticated");
      
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (updates: {
      name?: string;
      base_currency?: string;
      theme?: string;
      locale?: string;
    }) => {
      if (!user?.id) throw new Error("User not authenticated");
      
      // First check if profile exists
      const { data: existing } = await supabase
        .from("profiles")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();
      
      // If no profile exists, create one first
      if (!existing) {
        const { error: insertError } = await supabase
          .from("profiles")
          .insert({ user_id: user.id, ...updates });
        
        if (insertError) throw insertError;
        
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("user_id", user.id)
          .single();
        
        if (error) throw error;
        return data;
      }
      
      // Update existing profile
      const { data, error } = await supabase
        .from("profiles")
        .update(updates)
        .eq("user_id", user.id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast({
        title: "Success",
        description: "Profile updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update profile",
        variant: "destructive",
      });
    },
  });
}