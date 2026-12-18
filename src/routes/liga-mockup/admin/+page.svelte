<script lang="ts">
	// MOCKUP – hardkodede data, slettes etter godkjenning
	import { page } from '$app/state';
	import LigaBand from '../LigaBand.svelte';

	const tab = $derived(page.url.searchParams.get('tab') ?? 'deltakere');
	const codes = ['MPO', 'FPO', 'MA1', 'MA3', 'FA3', 'FA4', 'MJ18', 'FJ18'];
	const divisions = [
		{
			code: 'MPO',
			total: 18,
			players: [
				{ name: 'Ola Nordmann', pdga: '98765', how: 'Vipps', noShow: false },
				{ name: 'Per Hansen', pdga: '', how: 'Vipps', noShow: false },
				{ name: 'Ali Khan', pdga: '112233', how: 'Kontant', noShow: false },
				{ name: 'Jonas Berg', pdga: '', how: 'Vipps', noShow: true }
			]
		},
		{
			code: 'MA1',
			total: 15,
			players: [
				{ name: 'Kari Nordmann', pdga: '123456', how: 'Vipps', noShow: false },
				{ name: 'Thomas Bakke', pdga: '223344', how: 'Vipps', noShow: false }
			]
		},
		{ code: 'FPO', total: 5, players: [{ name: 'Ingrid Holm', pdga: '334455', how: 'Vipps', noShow: false }] },
		{ code: 'MA3', total: 4, players: [{ name: 'Sindre Moe', pdga: '', how: 'Vipps', noShow: false }] }
	];
	const winners = [
		{ code: 'MPO', name: 'Ola Nordmann', kr: 540, n: 18 },
		{ code: 'MA1', name: 'Kari Nordmann', kr: 450, n: 15 },
		{ code: 'FPO', name: 'Ingrid Holm', kr: 150, n: 5 },
		{ code: 'MA3', name: 'Sindre Moe', kr: 120, n: 4 }
	];
	const payouts = [
		{ name: 'Sindre Moe', konto: null, kr: 120, items: 'Runde 3 MA3' },
		{ name: 'Ola Nordmann', konto: '1234 56 78903', kr: 540, items: 'Runde 3 MPO' },
		{ name: 'Kari Nordmann', konto: '9876 54 32109', kr: 450, items: 'Runde 3 MA1' },
		{ name: 'Ingrid Holm', konto: '1111 22 33334', kr: 150, items: 'Runde 3 FPO' }
	];
	const season = [
		['Innbetalt', '15 700 kr'],
		['Rundepremier', '4 710 kr'],
		['Ace pot (ruller videre)', '1 570 kr'],
		['Sammenlagtpott', '3 140 kr'],
		['PDGA og gebyrer', '3 140 kr'],
		['Klubben', '3 140 kr']
	];

	const tabClass = (t: string) =>
		`rounded-full px-4 py-2 text-sm font-bold ${tab === t ? 'bg-[var(--color-text)] text-[var(--color-bg)]' : 'text-[var(--color-muted)] hover:text-[var(--color-text)]'}`;
	const pill = 'rounded-full bg-[var(--color-accent)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--color-accent-dark)]';
	const ghost = 'rounded-full border border-[var(--color-border)] px-5 py-2.5 text-sm font-bold text-[var(--color-text)] hover:border-[var(--color-text)]';
	const select = 'rounded-full border border-[var(--color-border)] bg-transparent px-3 py-1.5 text-sm text-[var(--color-text)]';
	const row = 'flex items-center gap-4 border-b border-[var(--color-border)] py-3.5';
	const h2 = 'text-2xl font-extrabold tracking-tight text-[var(--color-text)]';
</script>

<svelte:head>
	<title>Admin · Vårligaen 2027</title>
</svelte:head>

<LigaBand title="Runde 3, 12. mai" subtitle="42 påmeldt, 2 på venteliste. Påmeldingen stenger kl. 17." backHref="/liga-mockup" backLabel="Vårligaen 2027 – admin" />

<div class="mx-auto max-w-3xl px-4 pt-8 pb-20">
	<div class="flex items-center justify-between gap-4">
		<nav class="flex gap-1" aria-label="Admin">
			<a href="?tab=deltakere" class={tabClass('deltakere')} aria-current={tab === 'deltakere' ? 'page' : undefined}>Deltakere</a>
			<a href="?tab=premier" class={tabClass('premier')} aria-current={tab === 'premier' ? 'page' : undefined}>Premier</a>
		</nav>
		<p class="text-right text-xs text-[var(--color-muted)]">styret@stovnerfrisbee.no<br /><a href="#" class="hover:underline">Logg ut</a></p>
	</div>

	{#if tab === 'deltakere'}
		<div class="mt-8 flex flex-wrap gap-3">
			<button class={pill}>Last ned PDGA-liste</button>
			<button class={ghost}>Legg til spiller</button>
		</div>

		{#each divisions as d}
			<h2 class="mt-12 {h2}">{d.code} <span class="text-lg font-semibold text-[var(--color-muted)]">{d.total}</span></h2>
			<div class="mt-2">
				{#each d.players as p}
					<div class={row}>
						<div class="min-w-0 grow {p.noShow ? 'opacity-50' : ''}">
							<p class="font-semibold text-[var(--color-text)]">{p.name}</p>
							<p class="text-sm text-[var(--color-muted)]">{p.pdga ? `PDGA ${p.pdga}` : 'Uten PDGA-nr.'}, {p.how.toLowerCase()}</p>
						</div>
						<label class="flex shrink-0 items-center gap-2 text-sm text-[var(--color-muted)]">
							<input type="checkbox" checked={p.noShow} class="h-4 w-4 accent-[var(--color-accent)]" /> Ikke møtt
						</label>
						<select class="{select} shrink-0" aria-label="Klasse for {p.name}">
							{#each codes as c}<option selected={c === d.code}>{c}</option>{/each}
						</select>
					</div>
				{/each}
				{#if d.total > d.players.length}
					<p class="py-3 text-sm text-[var(--color-muted)]">og {d.total - d.players.length} til</p>
				{/if}
			</div>
		{/each}

		<h2 class="mt-12 {h2}">Venteliste <span class="text-lg font-semibold text-[var(--color-muted)]">2</span></h2>
		<div class="mt-2">
			<div class={row}><span class="w-6 text-[var(--color-muted)]">1</span><span class="grow text-[var(--color-text)]">Lars Strand</span><span class="text-sm text-[var(--color-muted)]">MA1</span></div>
			<div class={row}><span class="w-6 text-[var(--color-muted)]">2</span><span class="grow text-[var(--color-text)]">Sara Lund</span><span class="text-sm text-[var(--color-muted)]">FPO</span></div>
		</div>

		<div class="mt-16 border-t-2 border-[var(--color-text)] pt-6">
			<button class="text-sm font-bold text-[var(--color-accent)] hover:underline">Avlys runden og betal tilbake til alle</button>
		</div>
	{:else}
		<h2 class="mt-10 {h2}">Vinnere i runde 3</h2>
		<p class="mt-1 text-[var(--color-muted)]">30 kr per spiller i klassen.</p>
		<div class="mt-4">
			{#each winners as w}
				<div class={row}>
					<span class="w-12 shrink-0 font-bold text-[var(--color-text)]">{w.code}</span>
					<select class="{select} min-w-0 grow" aria-label="Vinner {w.code}"><option>{w.name}</option></select>
					<span class="w-20 shrink-0 text-right font-bold text-[var(--color-text)]">{w.kr} kr</span>
				</div>
			{/each}
			<div class={row}>
				<span class="w-12 shrink-0 font-bold text-[var(--color-text)]">Ace</span>
				<select class="{select} min-w-0 grow" aria-label="Ace"><option>Ingen ace</option></select>
				<span class="w-20 shrink-0 text-right font-bold text-[var(--color-text)]">0 kr</span>
			</div>
		</div>
		<p class="mt-3 text-sm text-[var(--color-muted)]">Ace poten er 1 570 kr (1 150 kr fra før og 42 × 10 kr). Uten ace ruller den videre til runde 4.</p>

		<h2 class="mt-14 {h2}">Til utbetaling</h2>
		<div class="mt-4">
			{#each payouts as p}
				<div class={row}>
					<div class="min-w-0 grow">
						<p class="font-semibold text-[var(--color-text)]">{p.name}</p>
						<p class="text-sm {p.konto ? 'text-[var(--color-muted)]' : 'font-semibold text-[var(--color-accent)]'}">{p.konto ?? 'Mangler kontonummer'}, {p.items}</p>
					</div>
					<span class="shrink-0 font-bold whitespace-nowrap text-[var(--color-text)]">{p.kr} kr</span>
					<button class="{ghost} shrink-0 px-4 py-2">Betalt</button>
				</div>
			{/each}
		</div>
		<div class="mt-6"><button class={pill}>Last ned for nettbanken</button></div>

		<h2 class="mt-14 {h2}">Sesongen så langt</h2>
		<dl class="mt-4">
			{#each season as [k, v]}
				<div class="flex justify-between border-b border-[var(--color-border)] py-3"><dt class="text-[var(--color-muted)]">{k}</dt><dd class="font-bold text-[var(--color-text)]">{v}</dd></div>
			{/each}
		</dl>
	{/if}
</div>
