-- Power BI: pola shift + dimensi pencarian handover lintas halaman.
--
-- Tujuan:
-- - Menambahkan label Normal/Abnormal pada dimensi shift.
-- - Menyediakan dimensi ringan berisi handover_id + form_number agar satu
--   input slicer dapat memfilter seluruh fact view melalui relasi handover_id.

create or replace view reporting.dim_shift as
select
  id as shift_id,
  name as shift_name,
  start_time,
  end_time,
  initcap(shift_type) as shift_type
from public.shifts;

create or replace view reporting.dim_handover as
select
  handover_id,
  form_number
from reporting.handover_fact;

grant select on
  reporting.dim_shift,
  reporting.dim_handover
to powerbi_reader;
