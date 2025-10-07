-- Create enum types
CREATE TYPE public.group_role AS ENUM ('owner', 'editor', 'viewer');
CREATE TYPE public.transaction_type AS ENUM ('income', 'expense', 'transfer');
CREATE TYPE public.account_type AS ENUM ('checking', 'savings', 'credit_card', 'investment', 'cash', 'other');
CREATE TYPE public.asset_liability_type AS ENUM ('asset', 'liability');

-- Create users profiles table
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT,
  email TEXT,
  locale TEXT DEFAULT 'en' CHECK (locale IN ('en', 'pt')),
  base_currency TEXT DEFAULT 'EUR' CHECK (base_currency IN ('EUR', 'GBP')),
  theme TEXT DEFAULT 'light' CHECK (theme IN ('light', 'dark')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create groups table
CREATE TABLE public.groups (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  owner_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create group_members table
CREATE TABLE public.group_members (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.group_role NOT NULL DEFAULT 'viewer',
  joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(group_id, user_id)
);

-- Create accounts table
CREATE TABLE public.accounts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  group_id UUID REFERENCES public.groups(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type public.account_type NOT NULL DEFAULT 'checking',
  currency TEXT NOT NULL DEFAULT 'EUR' CHECK (currency IN ('EUR', 'GBP')),
  initial_balance DECIMAL(15,2) DEFAULT 0,
  current_balance DECIMAL(15,2) DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CHECK ((user_id IS NOT NULL) OR (group_id IS NOT NULL))
);

-- Create categories table
CREATE TABLE public.categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  group_id UUID REFERENCES public.groups(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type public.transaction_type NOT NULL,
  parent_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  color TEXT DEFAULT '#6B7280',
  icon TEXT DEFAULT 'circle',
  is_system BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create transactions table
CREATE TABLE public.transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  account_id UUID NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  group_id UUID REFERENCES public.groups(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  description TEXT NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'EUR' CHECK (currency IN ('EUR', 'GBP')),
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  type public.transaction_type NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create loans table
CREATE TABLE public.loans (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  group_id UUID REFERENCES public.groups(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  principal DECIMAL(15,2) NOT NULL,
  rate_percent DECIMAL(5,2) NOT NULL,
  term_months INTEGER NOT NULL,
  start_date DATE NOT NULL,
  monthly_payment DECIMAL(15,2) NOT NULL,
  total_interest DECIMAL(15,2) NOT NULL,
  is_simulation BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CHECK ((user_id IS NOT NULL) OR (group_id IS NOT NULL))
);

-- Create assets_liabilities table
CREATE TABLE public.assets_liabilities (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  group_id UUID REFERENCES public.groups(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type public.asset_liability_type NOT NULL,
  value DECIMAL(15,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'EUR' CHECK (currency IN ('EUR', 'GBP')),
  is_liquid BOOLEAN DEFAULT true,
  notes TEXT,
  as_of_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CHECK ((user_id IS NOT NULL) OR (group_id IS NOT NULL))
);

-- Create imports_log table
CREATE TABLE public.imports_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  sheet_name TEXT,
  rows_imported INTEGER DEFAULT 0,
  errors_count INTEGER DEFAULT 0,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  error_details JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create audit_log table
CREATE TABLE public.audit_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id UUID,
  details_json JSONB,
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assets_liabilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.imports_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies for groups
CREATE POLICY "Users can view groups they belong to" ON public.groups FOR SELECT USING (
  auth.uid() = owner_user_id OR 
  EXISTS (SELECT 1 FROM public.group_members WHERE group_id = id AND user_id = auth.uid())
);
CREATE POLICY "Users can create groups" ON public.groups FOR INSERT WITH CHECK (auth.uid() = owner_user_id);
CREATE POLICY "Group owners can update their groups" ON public.groups FOR UPDATE USING (auth.uid() = owner_user_id);
CREATE POLICY "Group owners can delete their groups" ON public.groups FOR DELETE USING (auth.uid() = owner_user_id);

-- RLS Policies for group_members
CREATE POLICY "Users can view group memberships" ON public.group_members FOR SELECT USING (
  auth.uid() = user_id OR 
  EXISTS (SELECT 1 FROM public.groups WHERE id = group_id AND owner_user_id = auth.uid())
);
CREATE POLICY "Group owners can manage memberships" ON public.group_members FOR ALL USING (
  EXISTS (SELECT 1 FROM public.groups WHERE id = group_id AND owner_user_id = auth.uid())
);
CREATE POLICY "Users can join groups" ON public.group_members FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies for accounts
CREATE POLICY "Users can view their accounts" ON public.accounts FOR SELECT USING (
  auth.uid() = user_id OR 
  (group_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.group_members WHERE group_id = accounts.group_id AND user_id = auth.uid()))
);
CREATE POLICY "Users can manage their accounts" ON public.accounts FOR ALL USING (
  auth.uid() = user_id OR 
  (group_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.group_members WHERE group_id = accounts.group_id AND user_id = auth.uid() AND role IN ('owner', 'editor')))
);

-- RLS Policies for categories
CREATE POLICY "Users can view categories" ON public.categories FOR SELECT USING (
  is_system = true OR 
  auth.uid() = user_id OR 
  (group_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.group_members WHERE group_id = categories.group_id AND user_id = auth.uid()))
);
CREATE POLICY "Users can manage their categories" ON public.categories FOR ALL USING (
  auth.uid() = user_id OR 
  (group_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.group_members WHERE group_id = categories.group_id AND user_id = auth.uid() AND role IN ('owner', 'editor')))
);

-- RLS Policies for transactions
CREATE POLICY "Users can view their transactions" ON public.transactions FOR SELECT USING (
  auth.uid() = user_id OR 
  (group_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.group_members WHERE group_id = transactions.group_id AND user_id = auth.uid()))
);
CREATE POLICY "Users can manage their transactions" ON public.transactions FOR ALL USING (
  auth.uid() = user_id OR 
  (group_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.group_members WHERE group_id = transactions.group_id AND user_id = auth.uid() AND role IN ('owner', 'editor')))
);

-- RLS Policies for loans
CREATE POLICY "Users can view their loans" ON public.loans FOR SELECT USING (
  auth.uid() = user_id OR 
  (group_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.group_members WHERE group_id = loans.group_id AND user_id = auth.uid()))
);
CREATE POLICY "Users can manage their loans" ON public.loans FOR ALL USING (
  auth.uid() = user_id OR 
  (group_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.group_members WHERE group_id = loans.group_id AND user_id = auth.uid() AND role IN ('owner', 'editor')))
);

-- RLS Policies for assets_liabilities
CREATE POLICY "Users can view their assets/liabilities" ON public.assets_liabilities FOR SELECT USING (
  auth.uid() = user_id OR 
  (group_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.group_members WHERE group_id = assets_liabilities.group_id AND user_id = auth.uid()))
);
CREATE POLICY "Users can manage their assets/liabilities" ON public.assets_liabilities FOR ALL USING (
  auth.uid() = user_id OR 
  (group_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.group_members WHERE group_id = assets_liabilities.group_id AND user_id = auth.uid() AND role IN ('owner', 'editor')))
);

-- RLS Policies for imports_log
CREATE POLICY "Users can view their imports" ON public.imports_log FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create import logs" ON public.imports_log FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies for audit_log
CREATE POLICY "Users can view their audit logs" ON public.audit_log FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "System can create audit logs" ON public.audit_log FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_groups_updated_at BEFORE UPDATE ON public.groups FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_accounts_updated_at BEFORE UPDATE ON public.accounts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON public.transactions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_loans_updated_at BEFORE UPDATE ON public.loans FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_assets_liabilities_updated_at BEFORE UPDATE ON public.assets_liabilities FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email, name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for automatic profile creation
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Insert default system categories
INSERT INTO public.categories (name, type, is_system, color, icon) VALUES
-- Income categories
('Salary', 'income', true, '#10B981', 'banknote'),
('Freelance', 'income', true, '#10B981', 'briefcase'),
('Investment Returns', 'income', true, '#10B981', 'trending-up'),
('Other Income', 'income', true, '#10B981', 'plus-circle'),

-- Expense categories
('Housing', 'expense', true, '#EF4444', 'home'),
('Transportation', 'expense', true, '#F59E0B', 'car'),
('Food & Dining', 'expense', true, '#8B5CF6', 'utensils'),
('Groceries', 'expense', true, '#06B6D4', 'shopping-cart'),
('Entertainment', 'expense', true, '#EC4899', 'film'),
('Healthcare', 'expense', true, '#10B981', 'heart'),
('Education', 'expense', true, '#3B82F6', 'graduation-cap'),
('Clothing', 'expense', true, '#F97316', 'shirt'),
('Personal Care', 'expense', true, '#84CC16', 'scissors'),
('Utilities', 'expense', true, '#6366F1', 'zap'),
('Insurance', 'expense', true, '#14B8A6', 'shield'),
('Debt Payments', 'expense', true, '#EF4444', 'credit-card'),
('Savings', 'expense', true, '#10B981', 'piggy-bank'),
('Other Expenses', 'expense', true, '#6B7280', 'more-horizontal'),

-- Transfer categories
('Account Transfer', 'transfer', true, '#6B7280', 'arrow-right');

-- Create indexes for better performance
CREATE INDEX idx_profiles_user_id ON public.profiles(user_id);
CREATE INDEX idx_group_members_group_id ON public.group_members(group_id);
CREATE INDEX idx_group_members_user_id ON public.group_members(user_id);
CREATE INDEX idx_accounts_user_id ON public.accounts(user_id);
CREATE INDEX idx_accounts_group_id ON public.accounts(group_id);
CREATE INDEX idx_transactions_account_id ON public.transactions(account_id);
CREATE INDEX idx_transactions_user_id ON public.transactions(user_id);
CREATE INDEX idx_transactions_date ON public.transactions(date);
CREATE INDEX idx_transactions_category_id ON public.transactions(category_id);
CREATE INDEX idx_audit_log_user_id ON public.audit_log(user_id);
CREATE INDEX idx_audit_log_timestamp ON public.audit_log(timestamp);