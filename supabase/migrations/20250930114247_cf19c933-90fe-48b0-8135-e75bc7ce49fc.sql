-- Drop existing problematic policies
DROP POLICY IF EXISTS "Users can view groups they belong to" ON public.groups;
DROP POLICY IF EXISTS "Users can view group memberships" ON public.group_members;
DROP POLICY IF EXISTS "Group owners can manage memberships" ON public.group_members;

-- Create security definer functions to avoid recursion
CREATE OR REPLACE FUNCTION public.is_group_member(_user_id uuid, _group_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.group_members
    WHERE user_id = _user_id
      AND group_id = _group_id
  )
$$;

CREATE OR REPLACE FUNCTION public.is_group_owner(_user_id uuid, _group_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.groups
    WHERE id = _group_id
      AND owner_user_id = _user_id
  )
$$;

-- Recreate groups policies using security definer functions
CREATE POLICY "Users can view groups they belong to"
ON public.groups
FOR SELECT
USING (
  auth.uid() = owner_user_id 
  OR public.is_group_member(auth.uid(), id)
);

-- Recreate group_members policies using security definer functions
CREATE POLICY "Users can view group memberships"
ON public.group_members
FOR SELECT
USING (
  auth.uid() = user_id 
  OR public.is_group_owner(auth.uid(), group_id)
);

CREATE POLICY "Group owners can manage memberships"
ON public.group_members
FOR ALL
USING (public.is_group_owner(auth.uid(), group_id));