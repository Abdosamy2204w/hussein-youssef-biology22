grant execute on function public.submit_quiz_attempt(uuid, jsonb) to authenticated;
revoke execute on function public.submit_quiz_attempt(uuid, jsonb) from anon;
