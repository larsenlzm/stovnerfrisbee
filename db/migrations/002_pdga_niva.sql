-- PDGA velges nå med nivå i admin. Arrangementer som bare har kategorien PDGA, får nivået fra beskrivelsen
-- («PDGA C-tier»), ellers «PDGA» (nivå ikke satt). Samme regel som withPdgaTier i src/lib/content/edit.ts.
-- Både arbeidsversjonen og den publiserte endres likt, så statusen ikke blir «Endret, ikke sendt».
-- Kategoriene røres ikke, så nettsiden blir lik.

create function pg_temp.with_tier(d jsonb) returns jsonb language sql immutable as $$
	select case
		when d ? 'pdgaTier' or not coalesce(d->'categories' ? 'PDGA', false) then d
		else d || jsonb_build_object('pdgaTier', coalesce(
			'PDGA ' || upper(substring(d->>'description' from '(?i)PDGA ([lcba])-tier')) || '-tier',
			'PDGA'))
	end
$$;

with changed as (
	update content_items
	set data = pg_temp.with_tier(data),
		published = case when published is null then null else pg_temp.with_tier(published) end
	where kind = 'event'
		and (pg_temp.with_tier(data) is distinct from data
			or (published is not null and pg_temp.with_tier(published) is distinct from published))
	returning id, data->>'pdgaTier' as tier
)
insert into audit_log (actor, kind, item_id, action, details)
select 'automatisk oppdatering', 'event', id, 'pdga_tier', jsonb_build_object('pdgaTier', tier) from changed;

drop function pg_temp.with_tier(jsonb);
