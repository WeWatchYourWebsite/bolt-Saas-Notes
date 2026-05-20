/*
  # Revoke EXECUTE on handle_new_user from all non-privileged roles

  The trigger function handle_new_user() is SECURITY DEFINER and should never
  be callable via the REST API. Revoking from PUBLIC covers anon, authenticated,
  and any future roles that inherit from PUBLIC.
*/

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM authenticated;
