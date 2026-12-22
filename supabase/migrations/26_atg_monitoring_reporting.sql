-- Migration 26: reporting layer untuk Monitoring Level ATG.
--
-- Menambah fact view ATG dalam format long (satu baris per tangki per jam),
-- lalu memperluas dimensi produk/tank agar nilai dari atgMonitoring ikut terwakili.
-- Nilai non-numerik seperti "TC" tetap disimpan di level_raw dan level diisi NULL.

create or replace view reporting.atg_monitoring_fact as
select
  h.id as handover_id,
  h.form_number,
  h.tanggal as tanggal_operasional,
  h.shift_id,
  s.name as shift_name,
  nullif(h.operational_data->>'reguShift', '') as regu_shift,
  h.operator_id,
  p.full_name as operator_name,
  nullif(substring(coalesce(e.value->>'noTangki', '') from '([0-9]+)'), '') as no_tanki_normalized,
  coalesce(nullif(e.value->>'noTangki', ''), tp.no_tanki) as no_tangki,
  coalesce(tp.produk, nullif(e.value->>'produk', '')) as nama_produk,
  j.jam_label,
  j.jam_ke,
  j.level_raw,
  case
    when replace(trim(j.level_raw), ',', '.') ~ '^[0-9]+(\.[0-9]+)?$'
      then replace(trim(j.level_raw), ',', '.')::numeric
    else null
  end as level
from public.handovers h
left join public.shifts s on s.id = h.shift_id
left join public.profiles p on p.id = h.operator_id
cross join lateral jsonb_array_elements(
  case
    when jsonb_typeof(h.operational_data->'atgMonitoring') = 'array'
      then h.operational_data->'atgMonitoring'
    else '[]'::jsonb
  end
) as e(value)
cross join lateral (
  values
    ('Jam 1', 1, nullif(trim(e.value->>'jam1'), '')),
    ('Jam 2', 2, nullif(trim(e.value->>'jam2'), '')),
    ('Jam 3', 3, nullif(trim(e.value->>'jam3'), '')),
    ('Jam 4', 4, nullif(trim(e.value->>'jam4'), '')),
    ('Jam 5', 5, nullif(trim(e.value->>'jam5'), '')),
    ('Jam 6', 6, nullif(trim(e.value->>'jam6'), '')),
    ('Jam 7', 7, nullif(trim(e.value->>'jam7'), '')),
    ('Jam 8', 8, nullif(trim(e.value->>'jam8'), ''))
) as j(jam_label, jam_ke, level_raw)
left join public.tank_products tp
  on tp.no_tanki = nullif(substring(coalesce(e.value->>'noTangki', '') from '([0-9]+)'), '')
where j.level_raw is not null;

grant select on reporting.atg_monitoring_fact to powerbi_reader;
comment on view reporting.atg_monitoring_fact is 'Satu baris per tangki per jam untuk Monitoring Level ATG.';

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
  union
  select distinct nullif(e.value->>'produk', '')
  from public.handovers h
  cross join lateral jsonb_array_elements(
    case
      when jsonb_typeof(h.operational_data->'atgMonitoring') = 'array'
        then h.operational_data->'atgMonitoring'
      else '[]'::jsonb
    end
  ) e
  where nullif(e.value->>'produk', '') is not null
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
  union all
  select
    nullif(substring(coalesce(e.value->>'noTangki', '') from '([0-9]+)'), '') as no_tanki_normalized,
    coalesce(nullif(e.value->>'noTangki', ''), tp.no_tanki) as no_tanki,
    coalesce(tp.produk, nullif(e.value->>'produk', '')) as produk
  from public.handovers h
  cross join lateral jsonb_array_elements(
    case
      when jsonb_typeof(h.operational_data->'atgMonitoring') = 'array'
        then h.operational_data->'atgMonitoring'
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
