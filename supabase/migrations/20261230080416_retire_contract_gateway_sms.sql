-- Older contract clients could still enqueue an SMS for the retired identity gateway.
revoke execute on function public.request_contract_sms(uuid) from public, anon, authenticated, service_role;
