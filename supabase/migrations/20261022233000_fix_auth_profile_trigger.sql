create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  normalized_username text;
  display_name text;
begin
  normalized_username := lower(btrim(coalesce(new.raw_user_meta_data ->> 'username', '')));
  display_name := btrim(coalesce(new.raw_user_meta_data ->> 'name', ''));

  if normalized_username !~ '^[a-z0-9._-]{3,32}$' then
    raise exception 'A valid username is required to create a profile';
  end if;

  if display_name = '' then
    display_name := split_part(coalesce(new.email, ''), '@', 1);
  end if;

  if display_name = '' then
    display_name := normalized_username;
  end if;

  insert into public.profiles (id, name, email, role, username)
  values (
    new.id,
    display_name,
    new.email,
    'viewer'::public.user_role,
    normalized_username
  );

  return new;
end;
$function$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
