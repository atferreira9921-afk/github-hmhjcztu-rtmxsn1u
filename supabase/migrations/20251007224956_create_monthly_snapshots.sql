/*
  # Create Monthly Snapshots Table

  1. New Tables
    - `monthly_snapshots`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `group_id` (uuid, nullable for personal snapshots)
      - `snapshot_date` (date) - First day of the month
      - `total_cash` (numeric) - Total cash allocation (accounts + other categories)
      - `total_assets` (numeric) - Total assets value
      - `total_debts` (numeric) - Total debts
      - `cash_flow` (numeric) - Cash flow for the period
      - `total_money` (numeric) - Investments + money in accounts
      - `net_income_after_taxes` (numeric) - Manually entered value
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `monthly_snapshots` table
    - Add policies for authenticated users to manage their own snapshots

  3. Indexes
    - Add unique index on (user_id, group_id, snapshot_date) to prevent duplicate monthly entries
    - Add index on user_id for faster queries
    - Add index on snapshot_date for chronological queries

  4. Important Notes
    - Snapshots can be for personal (user_id) or group (group_id) contexts
    - Each snapshot represents the financial state on the first day of a month
    - All monetary values support manual editing after automatic capture
*/

CREATE TABLE IF NOT EXISTS monthly_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  group_id uuid,
  snapshot_date date NOT NULL,
  total_cash numeric(15,2) DEFAULT 0,
  total_assets numeric(15,2) DEFAULT 0,
  total_debts numeric(15,2) DEFAULT 0,
  cash_flow numeric(15,2) DEFAULT 0,
  total_money numeric(15,2) DEFAULT 0,
  net_income_after_taxes numeric(15,2) DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CHECK ((user_id IS NOT NULL)),
  CONSTRAINT unique_user_group_month UNIQUE (user_id, group_id, snapshot_date)
);

ALTER TABLE monthly_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own monthly snapshots"
  ON monthly_snapshots FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own monthly snapshots"
  ON monthly_snapshots FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own monthly snapshots"
  ON monthly_snapshots FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own monthly snapshots"
  ON monthly_snapshots FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_monthly_snapshots_user_id ON monthly_snapshots(user_id);
CREATE INDEX IF NOT EXISTS idx_monthly_snapshots_group_id ON monthly_snapshots(group_id);
CREATE INDEX IF NOT EXISTS idx_monthly_snapshots_date ON monthly_snapshots(snapshot_date DESC);