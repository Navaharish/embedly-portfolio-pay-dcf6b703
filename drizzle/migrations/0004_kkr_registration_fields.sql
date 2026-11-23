ALTER TABLE public.registrations
  ADD COLUMN IF NOT EXISTS program text NOT NULL DEFAULT 'EMBEDDLY_STANDARD',
  ADD COLUMN IF NOT EXISTS whatsapp text,
  ADD COLUMN IF NOT EXISTS city text,
  ADD COLUMN IF NOT EXISTS state text,
  ADD COLUMN IF NOT EXISTS preferred_location text,
  ADD COLUMN IF NOT EXISTS interest text,
  ADD COLUMN IF NOT EXISTS experience text,
  ADD COLUMN IF NOT EXISTS kit_status text;
CREATE INDEX IF NOT EXISTS registrations_program_idx ON public.registrations(program);