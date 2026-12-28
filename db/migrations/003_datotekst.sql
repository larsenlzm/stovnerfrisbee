-- «Egen datotekst» som er lik teksten nettsiden lager selv, gjør bare at teksten ikke følger datoene når de endres.
-- Den fjernes, i både arbeidsversjon og publisert, så nettsiden blir lik og statusen ikke endres.
-- Samme regel som autoDateText i src/lib/content/site.ts og withoutAutoDateText i src/lib/content/edit.ts.

create function pg_temp.date_label(s0 text, e0 text) returns text language plpgsql immutable as $$
declare
	months text[] := array['januar','februar','mars','april','mai','juni','juli','august','september','oktober','november','desember'];
	s text := coalesce(nullif(s0, ''), nullif(e0, ''));
	e text := coalesce(nullif(e0, ''), nullif(s0, ''));
	y1 int; m1 int; d1 int; y2 int; m2 int; d2 int;
begin
	if s is null then return ''; end if;
	y1 := split_part(s, '-', 1)::int; m1 := split_part(s, '-', 2)::int; d1 := split_part(s, '-', 3)::int;
	y2 := split_part(e, '-', 1)::int; m2 := split_part(e, '-', 2)::int; d2 := split_part(e, '-', 3)::int;
	if s = e then return format('%s. %s %s', d1, months[m1], y1); end if;
	if y1 = y2 and m1 = m2 then return format('%s.–%s. %s %s', d1, d2, months[m1], y1); end if;
	if y1 = y2 then return format('%s. %s – %s. %s %s', d1, months[m1], d2, months[m2], y1); end if;
	return format('%s. %s %s – %s. %s %s', d1, months[m1], y1, d2, months[m2], y2);
end
$$;

create function pg_temp.auto_date_text(d jsonb) returns text language plpgsql immutable as $$
declare
	short text[] := array['jan','feb','mar','apr','mai','jun','jul','aug','sep','okt','nov','des'];
	plural text[] := array['Søndager','Mandager','Tirsdager','Onsdager','Torsdager','Fredager','Lørdager'];
	s text := d->>'startDate';
	e text := d->>'endDate';
begin
	if d->>'type' in ('league', 'weekly') and d ? 'weekday' and s is not null and e is not null and s <> e then
		return format('%s %s. %s – %s. %s', plural[(d->>'weekday')::int + 1],
			split_part(s, '-', 3)::int, short[split_part(s, '-', 2)::int],
			split_part(e, '-', 3)::int, short[split_part(e, '-', 2)::int]);
	end if;
	return pg_temp.date_label(s, e);
end
$$;

create function pg_temp.without_auto(d jsonb) returns jsonb language sql immutable as $$
	select case when d ? 'dateText' and btrim(d->>'dateText') = pg_temp.auto_date_text(d) then d - 'dateText' else d end
$$;

with changed as (
	update content_items
	set data = pg_temp.without_auto(data),
		published = case when published is null then null else pg_temp.without_auto(published) end
	where kind = 'event'
		and (pg_temp.without_auto(data) is distinct from data
			or (published is not null and pg_temp.without_auto(published) is distinct from published))
	returning id
)
insert into audit_log (actor, kind, item_id, action)
select 'automatisk oppdatering', 'event', id, 'date_text' from changed;

drop function pg_temp.without_auto(jsonb);
drop function pg_temp.auto_date_text(jsonb);
drop function pg_temp.date_label(text, text);
