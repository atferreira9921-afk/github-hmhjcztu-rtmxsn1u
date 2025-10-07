-- Add new columns to assets_liabilities table for household asset management
ALTER TABLE public.assets_liabilities
ADD COLUMN IF NOT EXISTS purchase_value numeric,
ADD COLUMN IF NOT EXISTS purchase_date date,
ADD COLUMN IF NOT EXISTS room text;