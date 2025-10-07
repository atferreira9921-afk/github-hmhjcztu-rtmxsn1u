-- Add columns to track who bought and who uses the asset
ALTER TABLE public.assets_liabilities
ADD COLUMN purchased_by_user_id uuid REFERENCES auth.users(id),
ADD COLUMN used_by_user_ids uuid[] DEFAULT ARRAY[]::uuid[];

-- Add index for better query performance
CREATE INDEX idx_assets_liabilities_used_by ON public.assets_liabilities USING GIN(used_by_user_ids);

COMMENT ON COLUMN public.assets_liabilities.purchased_by_user_id IS 'User who purchased this asset';
COMMENT ON COLUMN public.assets_liabilities.used_by_user_ids IS 'Array of user IDs who use this asset';