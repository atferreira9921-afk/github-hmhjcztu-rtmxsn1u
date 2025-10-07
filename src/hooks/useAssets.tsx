import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/contexts/ProfileContext";
import { toast } from "@/hooks/use-toast";

export interface Asset {
  id: string;
  name: string;
  value: number;
  purchase_value: number | null;
  purchase_date: string | null;
  room: string | null;
  notes: string | null;
  is_liquid: boolean;
  as_of_date: string;
  user_id: string | null;
  group_id: string | null;
  currency: string;
  created_at: string;
  updated_at: string;
  purchased_by_user_id: string | null;
  used_by_user_ids: string[] | null;
}

export const useAssets = () => {
  const { user } = useAuth();
  const { selectedUserId, isJointView } = useProfile();

  return useQuery({
    queryKey: ["assets", selectedUserId, isJointView],
    queryFn: async () => {
      if (!user?.id) throw new Error("User not authenticated");

      let query = supabase
        .from("assets_liabilities")
        .select("*")
        .eq("type", "asset")
        .order("created_at", { ascending: false });

      if (isJointView) {
        query = query.not("group_id", "is", null);
      } else if (selectedUserId) {
        query = query.eq("user_id", selectedUserId);
      } else {
        query = query.eq("user_id", user.id);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data as Asset[];
    },
    enabled: !!user?.id,
  });
};

export const useCreateAsset = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (asset: {
      name: string;
      value: number;
      purchase_value?: number;
      purchase_date?: string;
      room?: string;
      notes?: string;
      is_liquid: boolean;
      as_of_date: string;
      group_id?: string | null;
      currency: string;
      purchased_by_user_id?: string;
      used_by_user_ids?: string[];
    }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("assets_liabilities")
        .insert({
          ...asset,
          type: "asset",
          user_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      toast({
        title: "Success",
        description: "Asset created successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
};

export const useUpdateAsset = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      ...updates
    }: {
      id: string;
      name?: string;
      value?: number;
      purchase_value?: number;
      purchase_date?: string;
      room?: string;
      notes?: string;
      is_liquid?: boolean;
      as_of_date?: string;
      group_id?: string | null;
      currency?: string;
      purchased_by_user_id?: string;
      used_by_user_ids?: string[];
    }) => {
      const { data, error } = await supabase
        .from("assets_liabilities")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      toast({
        title: "Success",
        description: "Asset updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
};

export const useDeleteAsset = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("assets_liabilities")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      toast({
        title: "Success",
        description: "Asset deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
};
