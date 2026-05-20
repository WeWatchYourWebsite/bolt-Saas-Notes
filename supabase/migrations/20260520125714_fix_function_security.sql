/*
  # Fix function security issues

  1. Changes
    - Set `search_path = ''` on `handle_new_user` and `update_updated_at` to prevent
      mutable search_path attacks (schema injection via search_path manipulation)
    - Revoke EXECUTE on `handle_new_user` from `anon` and `authenticated` roles since
      it is a SECURITY DEFINER trigger function that should never be called directly
      via the REST API

  2. Security
    - Both functions now use fully-qualified table references (public.profiles, public.notes)
      to work correctly with an empty search_path
    - Direct RPC calls to handle_new_user are blocked for anon and authenticated roles
*/

-- Fix handle_new_user: lock search_path and revoke public execute
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role)
  VALUES (
    NEW.id,
    NEW.email,
    'user'
  );
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM authenticated;

-- Fix update_updated_at: lock search_path
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
