-- Drop the existing vague SELECT policy on profiles
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;

-- Create an explicit policy that requires authentication and verifies user identity
CREATE POLICY "Authenticated users can view their own profile"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Add a policy allowing group members to view each other's profiles
-- This is needed for group collaboration features like ProfileSelector
CREATE POLICY "Group members can view each other's profiles"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.group_members gm1
      INNER JOIN public.group_members gm2 ON gm1.group_id = gm2.group_id
      WHERE gm1.user_id = auth.uid()
        AND gm2.user_id = profiles.user_id
    )
  );