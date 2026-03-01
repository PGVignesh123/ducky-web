-- Fix for the "violates foreign key constraint fk_pairs_user_b" or similar pairs error on sign up.
-- The issue is that the 'users' table has a 'pair_id' column that references the 'pairs' table.
-- If a pair is deleted, or a user tries to sign up again with an old leftover session, 
-- it tries to save a pair_id that no longer exists in the 'pairs' table.

-- 1. Drop the strict foreign key on users.pair_id
ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_pair_id_fkey;

-- 2. Add it back with ON DELETE SET NULL, so if a pair is deleted, the user's pair_id just becomes null
ALTER TABLE public.users ADD CONSTRAINT users_pair_id_fkey 
  FOREIGN KEY (pair_id) REFERENCES public.pairs(id) ON DELETE SET NULL;

-- 3. Clean up any existing bad data (set pair_id to null if the pair no longer exists)
UPDATE public.users 
SET pair_id = NULL 
WHERE pair_id IS NOT NULL 
AND pair_id NOT IN (SELECT id FROM public.pairs);
