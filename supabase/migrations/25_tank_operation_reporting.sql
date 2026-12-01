-- Migration 25: reporting layer untuk Tangki Penimbunan dan Tangki Penyaluran.
--
-- Menambah fact view operasi tangki, lalu memperluas dimensi tank/produk
-- agar nilai dari penimbunanTanks/penyaluranTanks ikut terwakili.

create or replace view reporting.tank_operation_fact as
select
  h.id as handover_id,
  h.form_number,
  h.tanggal as tanggal_operasional,
  h.shift_id,
  s.name as shift_name,
  nullif(h.operational_data->>'reguShift', '') as regu_shift,
  h.operator_id,
  p.full_name as operator_name,
  e.operation_type,
  nullif(substring(coalesce(e.value->>'noTangki', '') from '([0-9]+)'), '') as no_tanki_normalized,
  coalesce(nullif(e.value->>'noTangki', ''), tp.no_tanki) as no_tangki,
  coalesce(tp.produk, nullif(e.value->>'namaProduk', '')) as nama_produk,
  nullif(e.value->>'movOut', '') as mov_out,
  nullif(e.value->>'movIn', '') as mov_in,
  nullif(e.value->>'valveManualOut', '') as valve_manual_out,
  nullif(e.value->>'valveManualIn', '') as valve_manual_in,
  nullif(e.value->>'keterangan', '') as keterangan
from public.handovers h
left join public.shifts s on s.id = h.shift_id
left join public.profiles p on p.id = h.operator_id
cross join lateral (
  select 'Penimbunan'::text as operation_type, pen.value
  from jsonb_array_elements(
    case
      when jsonb_typeof(h.operational_data->'penimbunanTanks') = 'array'
        then h.operational_data->'penimbunanTanks'
      else '[]'::jsonb
    end
  ) as pen(value)
  union all
  select 'Penyaluran'::text, sal.value
  from jsonb_array_elements(
    case
      when jsonb_typeof(h.operational_data->'penyaluranTanks') = 'array'
        then h.operational_data->'penyaluranTanks'
      else '[]'::jsonb
    end
  ) as sal(value)
) e
left join public.tank_products tp
  on tp.no_tanki = nullif(substring(coalesce(e.value->>'noTangki', '') from '([0-9]+)'), '');

grant select on reporting.tank_operation_fact to powerbi_reader;
comment on view reporting.tank_operation_fact is 'Satu baris per tangki penimbunan/penyaluran beserta status MOV dan valve manual.';

-- ============================================================
-- Dimensi: sertakan tank/produk dari tangki penimbunan & penyaluran.
-- ============================================================
create or replace view reporting.dim_product as
select produk, produk as produk_name
from (
  select distinct produk
  from public.tank_products
  where produk is not null
  union
  select distinct tp.produk
  from public.handovers h
  cross join lateral jsonb_array_elements(
    case
      when jsonb_typeof(h.operational_data->'tankLevels') = 'array'
        then h.operational_data->'tankLevels'
      else '[]'::jsonb
    end
  ) e
  left join public.tank_products tp
    on tp.no_tanki = nullif(substring(coalesce(e.value->>'noTanki', '') from '([0-9]+)'), '')
  where tp.produk is not null
  union
  select distinct nullif(e.value->>'produk', '')
  from public.handovers h
  cross join lateral jsonb_array_elements(
    case
      when jsonb_typeof(h.operational_data->'tankLevels') = 'array'
        then h.operational_data->'tankLevels'
      else '[]'::jsonb
    end
  ) e
  where nullif(e.value->>'produk', '') is not null
  union
  select distinct nullif(e.value->>'namaProduk', '')
  from public.handovers h
  cross join lateral jsonb_array_elements(
    case
      when jsonb_typeof(h.operational_data->'transferRequests') = 'array'
        then h.operational_data->'transferRequests'
      else '[]'::jsonb
    end
  ) e
  where nullif(e.value->>'namaProduk', '') is not null
  union
  select distinct tp.produk
  from public.handovers h
  cross join lateral jsonb_array_elements(
    case
      when jsonb_typeof(h.operational_data->'receivingTanks') = 'array'
        then h.operational_data->'receivingTanks'
      else '[]'::jsonb
    end
  ) e
  left join public.tank_products tp
    on tp.no_tanki = nullif(substring(coalesce(e.value->>'noTangki', '') from '([0-9]+)'), '')
  where tp.produk is not null
  union
  select distinct nullif(e.value->>'namaProduk', '')
  from public.handovers h
  cross join lateral jsonb_array_elements(
    case
      when jsonb_typeof(h.operational_data->'receivingTanks') = 'array'
        then h.operational_data->'receivingTanks'
      else '[]'::jsonb
    end
  ) e
  where nullif(e.value->>'namaProduk', '') is not null
  union
  select distinct tp.produk
  from public.handovers h
  cross join lateral jsonb_array_elements(
    case
      when jsonb_typeof(h.operational_data->'penimbunanTanks') = 'array'
        then h.operational_data->'penimbunanTanks'
      else '[]'::jsonb
    end
  ) e
  left join public.tank_products tp
    on tp.no_tanki = nullif(substring(coalesce(e.value->>'noTangki', '') from '([0-9]+)'), '')
  where tp.produk is not null
  union
  select distinct nullif(e.value->>'namaProduk', '')
  from public.handovers h
  cross join lateral jsonb_array_elements(
    case
      when jsonb_typeof(h.operational_data->'penimbunanTanks') = 'array'
        then h.operational_data->'penimbunanTanks'
      else '[]'::jsonb
    end
  ) e
  where nullif(e.value->>'namaProduk', '') is not null
  union
  select distinct tp.produk
  from public.handovers h
  cross join lateral jsonb_array_elements(
    case
      when jsonb_typeof(h.operational_data->'penyaluranTanks') = 'array'
        then h.operational_data->'penyaluranTanks'
      else '[]'::jsonb
    end
  ) e
  left join public.tank_products tp
    on tp.no_tanki = nullif(substring(coalesce(e.value->>'noTangki', '') from '([0-9]+)'), '')
  where tp.produk is not null
  union
  select distinct nullif(e.value->>'namaProduk', '')
  from public.handovers h
  cross join lateral jsonb_array_elements(
    case
      when jsonb_typeof(h.operational_data->'penyaluranTanks') = 'array'
        then h.operational_data->'penyaluranTanks'
      else '[]'::jsonb
    end
  ) e
  where nullif(e.value->>'namaProduk', '') is not null
) p;

create or replace view reporting.dim_tank as
select
  no_tanki_normalized as no_tanki_key,
  max(no_tanki) as no_tanki_label,
  max(produk) as produk
from (
  select
    no_tanki as no_tanki_normalized,
    no_tanki,
    produk
  from public.tank_products
  where no_tanki is not null
  union all
  select
    nullif(substring(coalesce(e.value->>'noTanki', '') from '([0-9]+)'), '') as no_tanki_normalized,
    coalesce(nullif(e.value->>'noTanki', ''), tp.no_tanki) as no_tanki,
    coalesce(tp.produk, nullif(e.value->>'produk', '')) as produk
  from public.handovers h
  cross join lateral jsonb_array_elements(
    case
      when jsonb_typeof(h.operational_data->'tankLevels') = 'array'
        then h.operational_data->'tankLevels'
      else '[]'::jsonb
    end
  ) e
  left join public.tank_products tp
    on tp.no_tanki = nullif(substring(coalesce(e.value->>'noTanki', '') from '([0-9]+)'), '')
  union all
  select
    nullif(substring(coalesce(e.value->>'noTangki', '') from '([0-9]+)'), '') as no_tanki_normalized,
    coalesce(nullif(e.value->>'noTangki', ''), tp.no_tanki) as no_tanki,
    coalesce(tp.produk, nullif(e.value->>'namaProduk', '')) as produk
  from public.handovers h
  cross join lateral jsonb_array_elements(
    case
      when jsonb_typeof(h.operational_data->'receivingTanks') = 'array'
        then h.operational_data->'receivingTanks'
      else '[]'::jsonb
    end
  ) e
  left join public.tank_products tp
    on tp.no_tanki = nullif(substring(coalesce(e.value->>'noTangki', '') from '([0-9]+)'), '')
  union all
  select
    nullif(substring(coalesce(e.value->>'noTangki', '') from '([0-9]+)'), '') as no_tanki_normalized,
    coalesce(nullif(e.value->>'noTangki', ''), tp.no_tanki) as no_tanki,
    coalesce(tp.produk, nullif(e.value->>'namaProduk', '')) as produk
  from public.handovers h
  cross join lateral jsonb_array_elements(
    case
      when jsonb_typeof(h.operational_data->'penimbunanTanks') = 'array'
        then h.operational_data->'penimbunanTanks'
      else '[]'::jsonb
    end
  ) e
  left join public.tank_products tp
    on tp.no_tanki = nullif(substring(coalesce(e.value->>'noTangki', '') from '([0-9]+)'), '')
  union all
  select
    nullif(substring(coalesce(e.value->>'noTangki', '') from '([0-9]+)'), '') as no_tanki_normalized,
    coalesce(nullif(e.value->>'noTangki', ''), tp.no_tanki) as no_tanki,
    coalesce(tp.produk, nullif(e.value->>'namaProduk', '')) as produk
  from public.handovers h
  cross join lateral jsonb_array_elements(
    case
      when jsonb_typeof(h.operational_data->'penyaluranTanks') = 'array'
        then h.operational_data->'penyaluranTanks'
      else '[]'::jsonb
    end
  ) e
  left join public.tank_products tp
    on tp.no_tanki = nullif(substring(coalesce(e.value->>'noTangki', '') from '([0-9]+)'), '')
) t
where no_tanki_normalized is not null
group by no_tanki_normalized;

grant select on
  reporting.dim_product,
  reporting.dim_tank
to powerbi_reader;

comment on view reporting.dim_product is 'Daftar produk; dibangun dari tabel public agar tidak siklus dengan fact view.';
comment on view reporting.dim_tank is 'Daftar tank; dibangun dari tabel public agar tidak siklus dengan fact view.';
