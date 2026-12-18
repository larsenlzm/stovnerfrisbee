-- Innhold som redigeres i admin: arrangementer, styret og banestatus.
-- Én tabell for alle typene, så utkast, godkjenning og publisering virker likt overalt.
create table content_items (
	kind text not null check (kind in ('event', 'board', 'course_status')),
	id text not null,
	-- draft: endret, ikke sendt. pending: venter på godkjenning. published: likt det publiserte. removed: tatt ned.
	status text not null check (status in ('draft', 'pending', 'published', 'removed')),
	data jsonb not null,           -- arbeidsversjonen admin viser
	published jsonb,               -- det nettsiden viser, null hvis aldri publisert eller tatt ned
	remove_requested boolean not null default false,
	created_at timestamptz not null default now(),
	created_by text not null,
	updated_at timestamptz not null default now(),
	updated_by text not null,
	published_at timestamptz,
	published_by text,
	primary key (kind, id)
);

-- Bilder (styret). slot draft er det som ligger i arbeidsversjonen, published det nettsiden viser.
create table content_images (
	kind text not null,
	id text not null,
	slot text not null check (slot in ('draft', 'published')),
	mime text not null,
	bytes bytea not null,
	primary key (kind, id, slot),
	foreign key (kind, id) references content_items (kind, id) on delete cascade
);

create table audit_log (
	id bigserial primary key,
	at timestamptz not null default now(),
	actor text not null,
	kind text not null,
	item_id text not null,
	action text not null,
	details jsonb
);
create index audit_log_item on audit_log (kind, item_id, at desc);
