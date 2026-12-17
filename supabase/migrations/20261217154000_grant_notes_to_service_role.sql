-- Edge Function 使用 service_role 访问 PostgREST，需要显式授权
grant select, insert, update, delete on public.notes to service_role;
