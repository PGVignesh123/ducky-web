-- Add new interaction types to support the distinct buttons: Love, Sparkles, and Hydration

ALTER TABLE public.interactions DROP CONSTRAINT IF EXISTS interactions_type_check;
ALTER TABLE public.interactions ADD CONSTRAINT interactions_type_check 
  CHECK (type IN ('thinking_of_you', 'hydration_reminder', 'sparkles', 'love'));
