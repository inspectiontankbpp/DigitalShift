alter table public.shifts
  add column if not exists shift_type text not null default 'normal';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'shifts_shift_type_check'
  ) then
    alter table public.shifts
      add constraint shifts_shift_type_check
      check (shift_type in ('normal', 'abnormal'));
  end if;
end $$;

insert into public.shifts (name, start_time, end_time, is_active, shift_type)
values
  ('Pagi - Sore', '08:00', '00:00', true, 'abnormal'),
  ('Sore - Malam', '16:00', '08:00', true, 'abnormal')
on conflict (name) do update
set
  start_time = excluded.start_time,
  end_time = excluded.end_time,
  is_active = true,
  shift_type = excluded.shift_type;
