-- Fix foreign key constraints so that deleting a user from the Auth dashboard 
-- automatically cleans up their profile, pairs, and interactions without throwing "Database Error".

-- 1. Device Tokens
ALTER TABLE public.device_tokens DROP CONSTRAINT IF EXISTS device_tokens_user_id_fkey;
ALTER TABLE public.device_tokens ADD CONSTRAINT device_tokens_user_id_fkey 
  FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

-- 2. Interactions (if a user is deleted, delete interactions they sent)
ALTER TABLE public.interactions DROP CONSTRAINT IF EXISTS interactions_sender_id_fkey;
ALTER TABLE public.interactions ADD CONSTRAINT interactions_sender_id_fkey 
  FOREIGN KEY (sender_id) REFERENCES public.users(id) ON DELETE CASCADE;

-- 3. Pairs (User A)
ALTER TABLE public.pairs DROP CONSTRAINT IF EXISTS fk_pairs_user_a;
ALTER TABLE public.pairs ADD CONSTRAINT fk_pairs_user_a 
  FOREIGN KEY (user_a) REFERENCES public.users(id) ON DELETE CASCADE;

-- 4. Pairs (User B) - If B is deleted, just set them back to NULL so A can invite someone else
ALTER TABLE public.pairs DROP CONSTRAINT IF EXISTS fk_pairs_user_b;
ALTER TABLE public.pairs ADD CONSTRAINT fk_pairs_user_b 
  FOREIGN KEY (user_b) REFERENCES public.users(id) ON DELETE SET NULL;

-- 5. Users (The profile itself)
ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_id_fkey;
ALTER TABLE public.users ADD CONSTRAINT users_id_fkey 
  FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;
