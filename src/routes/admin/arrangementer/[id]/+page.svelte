<script lang="ts">
	import { untrack } from 'svelte';
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import AdminHeader from '$lib/components/admin/AdminHeader.svelte';
	import Badge from '$lib/components/admin/Badge.svelte';
	import EventRow from '$lib/components/EventRow.svelte';
	import { CATEGORIES, COURSES, DESCRIPTION_MAX, PDGA_TIERS, type EventData, type EventType } from '$lib/content/types';
	import { eventWarnings, toSiteEvent, validateEvent } from '$lib/content/validate';
	import { generateRounds, normalizeEvent, weekdayOf } from '$lib/content/edit';
	import { shortDate, WEEKDAYS } from '$lib/content/admin-view';
	import { autoDateText } from '$lib/content/site';

	let { data, form } = $props();

	// Skjemaet jobber på en kopi. Etter en feil vises det som ble sendt.
	let ev: EventData = $state(untrack(() => structuredClone((form as { data?: EventData } | null)?.data ?? data.data)));
	let roundCount = $state(untrack(() => ev.rounds?.length || 8));
	// Nye data fra serveren (lagret, eller et annet arrangement) erstatter skjemaet
	$effect.pre(() => {
		const fresh = data.data;
		untrack(() => {
			ev = structuredClone(fresh);
			roundCount = ev.rounds?.length || 8;
		});
	});
	let busy = $state(false);

	const approver = $derived(page.data.admin?.role === 'approver');
	const clean = $derived(normalizeEvent(ev));
	const problems = $derived(validateEvent(clean));
	const warnings = $derived(eventWarnings(clean));
	const preview = $derived(toSiteEvent({ ...clean, title: clean.title || 'Navn på arrangementet', description: clean.description || 'Beskrivelsen vises her.', categories: clean.categories.length ? clean.categories : ['–'] }));
	const message = $derived((form as { message?: string } | null)?.message ?? page.url.searchParams.get('melding'));
	const isError = $derived(!!form && 'data' in (form as object));

	const checks = $derived([
		{ label: 'Navn', ok: !problems.includes('Mangler tittel') },
		{ label: 'Dato', ok: !problems.some((p) => /dato/i.test(p)) },
		{ label: 'Kort beskrivelse', ok: !problems.includes('Mangler beskrivelse') },
		{ label: 'Kategori', ok: !problems.includes('Mangler kategori') },
		{ label: 'Lenke og lenketekst', ok: !problems.some((p) => /lenke/i.test(p)) }
	]);

	const TYPES: { id: EventType; label: string; sub: string }[] = [
		{ id: 'single', label: 'Enkeltarrangement', sub: 'Turnering eller sosialt' },
		{ id: 'league', label: 'Liga', sub: 'Flere runder, samme ukedag' },
		{ id: 'weekly', label: 'Ukentlig', sub: 'F.eks. Torsdagsgolf' }
	];
	const LINK_PRESETS = [
		{ label: 'DGScene', text: 'Påmelding på DGScene' },
		{ label: 'UDisc', text: 'Mer info på UDisc' },
		{ label: 'Tjing', text: 'Mer info på Tjing' }
	];

	function pickType(t: EventType) {
		ev.type = t;
		const add = t === 'league' ? 'Liga' : t === 'weekly' ? 'Ukentlig' : null;
		if (add && !ev.categories.includes(add)) ev.categories = [...ev.categories, add];
		if (t === 'league' && ev.startDate && !ev.rounds?.length) ev.rounds = generateRounds(ev.startDate, roundCount);
	}

	function makeRounds() {
		if (ev.startDate) ev.rounds = generateRounds(ev.startDate, roundCount);
	}

	function toggleCategory(c: string) {
		ev.categories = ev.categories.includes(c) ? ev.categories.filter((x) => x !== c) : [...ev.categories, c];
	}

	const submitting = () => {
		busy = true;
		return async ({ update }: { update: (o?: { reset?: boolean }) => Promise<void> }) => {
			await update({ reset: false });
			busy = false;
		};
	};
</script>

<form method="POST" action="?/lagre" use:enhance={submitting} class="contents">
	<input type="hidden" name="data" value={JSON.stringify(ev)} />

	<AdminHeader title={data.id ? clean.title || 'Arrangement' : 'Nytt arrangement'} crumb={{ href: '/admin/arrangementer', label: 'Arrangementer' }}>
		{#if data.badge}<Badge badge={data.badge} />{/if}
		<button class="a-btn a-btn-outline" disabled={busy}>Lagre utkast</button>
		{#if approver}
			<button class="a-btn a-btn-primary" formaction="?/publiser" disabled={busy || (problems.length > 0 && !data.removeRequested)}>
				{data.removeRequested ? 'Godkjenn: ta ned' : 'Publiser'}
			</button>
		{:else}
			<button class="a-btn a-btn-primary" name="send" value="1" disabled={busy || problems.length > 0}>Send til godkjenning</button>
		{/if}
	</AdminHeader>

	{#if message}
		<p role={isError ? 'alert' : 'status'} class="mx-5 mt-5 rounded-lg p-3 sm:mx-8 {isError ? 'a-draft' : 'a-published'}">{message}</p>
	{/if}

	<div class="flex flex-wrap items-start gap-8 p-5 sm:p-8">
		<div class="flex min-w-0 flex-[999_1_560px] flex-col gap-6">
			<section class="a-card" aria-labelledby="s1">
				<h2 id="s1" class="text-[20px] font-bold">1. Hva slags arrangement?</h2>
				<div role="group" aria-label="Type" class="grid gap-2.5 [grid-template-columns:repeat(auto-fit,minmax(160px,1fr))]">
					{#each TYPES as t (t.id)}
						<button
							type="button"
							aria-pressed={ev.type === t.id}
							onclick={() => pickType(t.id)}
							class="min-h-16 cursor-pointer rounded-[10px] px-3.5 py-3 text-left {ev.type === t.id ? 'border-2 border-green bg-[#EEF3EF]' : 'm-px border border-[#C9C4B4] bg-white'}"
						>
							<strong class="block">{t.label}</strong><span class="text-[14px] text-[#5A615B]">{t.sub}</span>
						</button>
					{/each}
				</div>
				<label class="a-lb">Navn
					<input class="a-in" bind:value={ev.title} placeholder="F.eks. Høstligaen 2027" required />
				</label>
				<div class="flex flex-wrap gap-4">
					<label class="a-lb flex-[1_1_200px]">Bane
						<input class="a-in" list="baner" bind:value={ev.course} placeholder="Velg eller skriv" />
						<datalist id="baner">{#each COURSES as c (c)}<option value={c}></option>{/each}</datalist>
						<span class="a-hint">Bruk navnet fra lista, så vises arrangementet i statusstripen på riktig bane.</span>
					</label>
					<label class="a-lb flex-[1_1_200px]">PDGA
						<select class="a-in" bind:value={ev.pdgaTier}>
							<option value={undefined}>Ikke PDGA</option>
							{#each PDGA_TIERS as t (t)}<option value={t}>{t === 'PDGA' ? 'PDGA (nivå ikke satt)' : t}</option>{/each}
						</select>
						<span class="a-hint">Gir kategorien PDGA på nettsiden.</span>
					</label>
				</div>
			</section>

			<section class="a-card" aria-labelledby="s2">
				<h2 id="s2" class="text-[20px] font-bold">2. Når?</h2>
				<div class="flex flex-wrap gap-4">
					<label class="a-lb flex-[1_1_180px]">{ev.type === 'league' ? 'Første runde' : ev.type === 'weekly' ? 'Første gang' : 'Dato'}
						<input class="a-in" type="date" bind:value={ev.startDate} onchange={() => ev.type === 'league' && makeRounds()} />
					</label>
					{#if ev.type === 'league'}
						<label class="a-lb flex-[1_1_120px]">Antall runder
							<input class="a-in" type="number" min="1" max="30" bind:value={roundCount} onchange={makeRounds} />
						</label>
					{:else}
						<label class="a-lb flex-[1_1_180px]">{ev.type === 'weekly' ? 'Siste gang' : 'Sluttdato'} (valgfritt)
							<input class="a-in" type="date" bind:value={ev.endDate} min={ev.startDate} />
						</label>
					{/if}
				</div>
				{#if ev.type === 'league'}
					{#if ev.rounds?.length}
						<div class="flex flex-col gap-2">
							<span class="a-hint">Rundene er laget hver {WEEKDAYS[weekdayOf(ev.rounds[0].date)]}. Endre datoen for å flytte en runde, eller kryss av for å avlyse.</span>
							<ol class="grid gap-2 [grid-template-columns:repeat(auto-fill,minmax(220px,1fr))]">
								{#each ev.rounds as r, i (i)}
									<li class="flex items-center gap-2 rounded-lg border border-[#C9D8CC] bg-[#EEF3EF] px-3 py-1.5 {r.cancelled ? 'opacity-60' : ''}">
										<strong class="w-8">R{i + 1}</strong>
										<label class="flex-1"><span class="sr-only">Dato runde {i + 1}</span><input type="date" class="w-full bg-transparent" bind:value={r.date} /></label>
										<label class="flex items-center gap-1 text-[14px]"><input type="checkbox" bind:checked={r.cancelled} class="size-5 accent-green" />Avlyst</label>
									</li>
								{/each}
							</ol>
						</div>
					{:else}
						<p class="a-hint">Velg første runde, så lages rundene.</p>
					{/if}
				{/if}
				<label class="a-lb">Egen datotekst <span class="a-hint">Valgfritt. Bare når teksten fra datoene ikke passer, f.eks. «Hver torsdag 17:30–20:30».</span>
					<input class="a-in" bind:value={ev.dateText} placeholder={autoDateText(clean) || 'Velg dato først'} />
					{#if !ev.dateText?.trim() && autoDateText(clean)}<span class="a-hint">Nettsiden viser «{autoDateText(clean)}», og teksten følger datoene.</span>{/if}
				</label>
			</section>

			<section class="a-card" aria-labelledby="s3">
				<h2 id="s3" class="text-[20px] font-bold">3. Påmelding og mer info</h2>
				<label class="a-lb">Lenke <span class="a-hint">DGScene, UDisc, Tjing eller en side her (starter med /). Tom: siden viser «Mer info kommer».</span>
					<input class="a-in" type="text" inputmode="url" autocomplete="off" spellcheck="false" bind:value={ev.link} placeholder="https://www.discgolfscene.com/…" />
				</label>
				{#if ev.link}
					<label class="a-lb">Tekst på lenken
						<input class="a-in" bind:value={ev.linkText} placeholder="F.eks. Meld deg på" />
					</label>
					<div class="flex flex-wrap gap-2">
						{#each LINK_PRESETS as p (p.label)}
							<button type="button" class="a-btn a-btn-outline min-h-10 px-3 text-[14px]" onclick={() => (ev.linkText = p.text)}>{p.text}</button>
						{/each}
					</div>
				{/if}
				<label class="a-lb">Resultater <span class="a-hint">Valgfritt. Lenke til PDGA, UDisc eller en resultatside.</span>
					<input class="a-in" type="text" inputmode="url" autocomplete="off" spellcheck="false" bind:value={ev.resultsLink} placeholder="https://…" />
				</label>
			</section>

			<section class="a-card" aria-labelledby="s4">
				<h2 id="s4" class="text-[20px] font-bold">4. Om arrangementet</h2>
				<label class="a-lb">Kort beskrivelse
					<span class="a-hint" aria-live="polite">Vises i lista. Helst under {DESCRIPTION_MAX} tegn ({DESCRIPTION_MAX - (ev.description?.length ?? 0)} igjen).</span>
					<textarea class="a-in resize-y" rows="3" bind:value={ev.description} placeholder="F.eks. Lavterskel sesongåpning, for alle nivåer."></textarea>
				</label>
				<fieldset class="flex flex-col gap-2">
					<legend class="text-[15px] font-semibold">Kategori <span class="a-hint">Velg minst én. PDGA velges over. «Ukentlig» trengs for at en ukentlig liga skal vises som «spilles i dag».</span></legend>
					<div class="flex flex-wrap gap-x-5 gap-y-1">
						{#each CATEGORIES.filter((c) => c !== 'PDGA') as c (c)}
							<label class="flex min-h-11 items-center gap-2"><input type="checkbox" class="size-5 accent-green" checked={ev.categories.includes(c)} onchange={() => toggleCategory(c)} />{c}</label>
						{/each}
					</div>
				</fieldset>
			</section>

			{#if data.id && data.published}
				<section class="a-card" aria-labelledby="s5">
					<h2 id="s5" class="text-[20px] font-bold">Ta ned</h2>
					<p class="text-[#5A615B]">{approver ? 'Fjerner arrangementet fra nettsiden. Det ligger fortsatt her i admin.' : 'Godkjennerne får beskjed og tar det ned.'}</p>
					<button class="a-btn a-btn-outline self-start" formaction="?/taNed" disabled={busy || data.removeRequested}>
						{approver ? 'Ta ned fra nettsiden' : data.removeRequested ? 'Venter på godkjenning' : 'Be om å ta ned'}
					</button>
				</section>
			{/if}
		</div>

		<aside aria-label="Forhåndsvisning" class="sticky top-6 flex min-w-0 flex-[1_1_380px] flex-col gap-4">
			<div class="text-[14px] font-bold tracking-[0.04em] text-[#5A615B] uppercase">Slik ser det ut på nettsiden</div>
			<ul class="rounded-xl border border-[#E0DCCF] bg-bg px-6 text-ink [&>li]:border-0">
				<EventRow {...preview} stacked />
			</ul>

			<div class="a-card gap-2.5 p-[18px]">
				<strong>Sjekkliste før publisering</strong>
				<ul class="flex flex-col gap-2">
					{#each checks as c (c.label)}
						<li class="flex items-center gap-2.5 text-[15px]">
							<span aria-hidden="true" class="flex size-[22px] shrink-0 items-center justify-center rounded-full text-[13px] font-bold {c.ok ? 'bg-green text-white' : 'border-2 border-[#C9C4B4]'}">{c.ok ? '✓' : ''}</span>
							{c.label}<span class="sr-only">{c.ok ? '(ferdig)' : '(mangler)'}</span>
						</li>
					{/each}
				</ul>
				{#if problems.length}
					<p class="text-[14px] text-[#7A2E0E]">{problems.join('. ')}.</p>
				{/if}
				{#each warnings as w (w)}<p class="text-[14px] text-[#5A615B]">{w}.</p>{/each}
			</div>

			{#if approver && data.status === 'pending'}
				<div class="a-card gap-2.5 p-[18px]">
					<strong>Ikke klar?</strong>
					<label class="a-lb">Melding til den som sendte <span class="a-hint">Valgfritt</span>
						<input class="a-in" name="grunn" />
					</label>
					<button class="a-btn a-btn-outline self-start" formaction="?/avvis" disabled={busy}>Send tilbake</button>
				</div>
			{/if}

			{#if data.history.length}
				<details class="a-card gap-2 p-[18px]">
					<summary class="cursor-pointer font-bold">Historikk</summary>
					<ul class="text-[14px] text-[#5A615B]">
						{#each data.history as h, i (i)}
							<li>{new Date(h.at).toLocaleString('nb-NO', { dateStyle: 'short', timeStyle: 'short' })}: {h.actor} · {({ create: 'opprettet', save: 'lagret', submit: 'sendte til godkjenning', publish: 'publiserte', unpublish: 'tok ned', reject: 'sendte tilbake', request_removal: 'ba om å ta ned', pdga_tier: 'satte PDGA-nivå', date_text: 'lot datoteksten følge datoene' } as Record<string, string>)[h.action] ?? h.action}</li>
						{/each}
					</ul>
				</details>
			{/if}
		</aside>
	</div>
</form>
