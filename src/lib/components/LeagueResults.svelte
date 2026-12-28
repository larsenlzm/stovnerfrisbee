<script lang="ts" module>
	// Resultatside for en liga. Data fra Tjing, se scripts/fetch-tjing-league.mjs (eller parse-varligaen.mjs for Vårligaen 2026).
	export interface LeagueData {
		holePars: number[];
		holeMeters: number[];
		rounds: {
			roundNumber: number;
			date: string;
			divisions: {
				code: string;
				players: { place: number; name: string; pdga: number | null; scores: (number | null)[]; total: number | string }[];
			}[];
		}[];
		standings: {
			code: string;
			players: { position: number; name: string; pdga: number | null; roundPoints: (number | null)[]; total: number | null }[];
		}[];
	}
</script>

<script lang="ts">
	import { track } from '$lib/analytics';
	import PageHeader from '$lib/components/PageHeader.svelte';

	interface Props {
		data: LeagueData;
		/** F.eks. «Vårligaen 2026». Brukes som overskrift og i sporingen. */
		title: string;
		/** Hvor mange av rundene som teller i sammendraget */
		countingRounds: number;
		layout?: string;
	}

	let { data, title, countingRounds, layout = 'Layout 2025' }: Props = $props();

	const DIV_ORDER = ['MPO', 'FPO', 'MA3', 'MA4', 'MP40', 'MJ18'];
	const roundCount = $derived(data.rounds.length);
	const par = $derived(data.holePars.reduce((a, b) => a + b, 0));

	const NO_MONTHS = ['jan','feb','mar','apr','mai','jun','jul','aug','sep','okt','nov','des'];
	function fmtDate(iso: string) {
		const [, m, d] = iso.split('-');
		return `${parseInt(d)}. ${NO_MONTHS[parseInt(m) - 1]}`;
	}

	function scoreClass(diff: number): string {
		if (diff <= -2) return 'eagle';
		if (diff === -1) return 'birdie';
		if (diff === 0) return 'par';
		if (diff === 1) return 'bogey';
		if (diff === 2) return 'double';
		return 'triple';
	}

	function fmtDiff(diff: number): string {
		if (diff === 0) return 'E';
		return diff > 0 ? `+${diff}` : `${diff}`;
	}

	function calcPot(divCode: string): number {
		return data.rounds.reduce((total, round) => {
			const div = round.divisions.find(d => d.code === divCode);
			return total + (div?.players.length ?? 0) * 20;
		}, 0);
	}

	// Returns the indices of rounds that are dropped (lowest-scoring, outside the counting rounds)
	function droppedIndices(roundPoints: (number | null)[]): Set<number> {
		const played = roundPoints
			.map((pts, i) => ({ pts: pts as number, i }))
			.filter(x => x.pts != null);
		if (played.length <= countingRounds) return new Set();
		played.sort((a, b) => a.pts - b.pts);
		return new Set(played.slice(0, played.length - countingRounds).map(x => x.i));
	}

	const availableDivs = $derived(
		DIV_ORDER.filter(d => data.standings.some(s => s.code === d))
	);

	let selectedDiv = $state('alle');
	let selectedView = $state<'totalt' | 'runder' | 'baner'>('totalt');
	let selectedRound = $state(1);

	// Hvilke divisjoner, visninger og runder folk ser på. Første kjøring er startvisningen, den telles ikke.
	let firstView = true;
	$effect(() => {
		const props = { division: selectedDiv, view: selectedView, round: selectedView === 'runder' ? selectedRound : undefined };
		if (firstView) {
			firstView = false;
			return;
		}
		track('results_view', { event_title: title, ...props });
	});

	// Rangering: summen av de beste rundene, uansett hvor mange runder man har spilt.
	// Tjing setter de med flest runder først, så vi rangerer selv. Lik sum gir delt plass (1, 2, 2, 4).
	function ranked(divCode: string) {
		const players = (data.standings.find(s => s.code === divCode)?.players ?? []).map(p => {
			const dropped = droppedIndices(p.roundPoints);
			const total = p.roundPoints.reduce((sum: number, pts, ri) => (!dropped.has(ri) && pts != null) ? sum + pts : sum, 0);
			return { ...p, dropped, total };
		});
		players.sort((a, b) => b.total - a.total);
		return players.map((p, i) => ({
			...p,
			position: i > 0 && p.total === players[i - 1].total ? players.findIndex(x => x.total === p.total) + 1 : i + 1
		}));
	}

	const overviewData = $derived(
		availableDivs.map(divCode => ({
			code: divCode,
			pot: calcPot(divCode),
			top3: ranked(divCode).slice(0, 3)
		}))
	);

	const standings = $derived(ranked(selectedDiv));

	const roundDivision = $derived(
		data.rounds[selectedRound - 1]?.divisions.find(d => d.code === selectedDiv) ?? null
	);

	const holeStats = $derived.by(() => {
		return data.holePars.map((par, i) => {
			let sum = 0, count = 0;
			for (const round of data.rounds) {
				const div = round.divisions.find(d => d.code === selectedDiv);
				if (!div) continue;
				for (const player of div.players) {
					const s = player.scores[i];
					if (s != null) { sum += s; count++; }
				}
			}
			const avg = count > 0 ? sum / count : null;
			return {
				hole: i + 1,
				par,
				meters: data.holeMeters[i],
				avg,
				avgVsPar: avg != null ? avg - par : null
			};
		});
	});

	const sortedHoleStats = $derived(
		[...holeStats].sort((a, b) => (b.avgVsPar ?? 0) - (a.avgVsPar ?? 0))
	);

	const maxAbsAvgVsPar = $derived(
		Math.max(...holeStats.map(h => Math.abs(h.avgVsPar ?? 0)), 0.01)
	);
</script>


<PageHeader
	eyebrow="Resultater · Stovner Discgolfpark"
	{title}
	subtitle="{roundCount} runder · {layout} · Par {par}. Topp {countingRounds} av {roundCount} runder teller i sammendraget."
	backHref="/arrangementer"
	backLabel="Arrangementer"
/>

{#snippet pill(active: boolean, label: string, onclick: () => void, sub?: string)}
	<button
		{onclick}
		aria-pressed={active}
		class="flex min-h-11 shrink-0 cursor-pointer flex-col items-center justify-center rounded-full px-5 py-1.5 font-bold transition-colors {active
			? 'bg-clay text-white'
			: 'border border-line text-ink hover:bg-panel'}"
	>
		<span class="leading-tight">{label}</span>
		{#if sub}<span class="text-[14px] leading-tight font-normal {active ? 'text-white' : 'text-muted'}">{sub}</span>{/if}
	</button>
{/snippet}

<div class="wrap space-y-8 pb-24">
	<!-- Divisjoner -->
	<div class="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Divisjon">
		{@render pill(selectedDiv === 'alle', 'Alle', () => (selectedDiv = 'alle'))}
		{#each availableDivs as div}
			{@render pill(selectedDiv === div, div, () => { selectedDiv = div; selectedView = 'totalt'; })}
		{/each}
	</div>

	<!-- ── ALLE DIVISJONER (oversikt) ── -->
	{#if selectedDiv === 'alle'}
		<div class="grid gap-x-12 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
			{#each overviewData as div}
				<section aria-labelledby="div-{div.code}">
					<div class="flex items-baseline justify-between gap-4 border-b-2 border-ink pb-2">
						<h2 id="div-{div.code}" class="h3">{div.code}</h2>
						<button onclick={() => { selectedDiv = div.code; selectedView = 'totalt'; }} class="link min-h-11 cursor-pointer">
							Full stilling<span class="sr-only"> for {div.code}</span>
						</button>
					</div>
					<ol>
						{#each div.top3 as player}
							<li class="flex items-baseline gap-4 border-b border-line py-3">
								<span class="date w-6 shrink-0">{player.position}</span>
								<span class="min-w-0 flex-1 truncate {player.position === 1 ? 'font-bold' : ''}">{player.name}</span>
								<span class="shrink-0 font-bold">{player.total} p</span>
							</li>
						{/each}
					</ol>
					<p class="mt-3 flex justify-between text-muted">
						<span>Sammenlagtpremie</span>
						<strong class="text-ink">{div.pot.toLocaleString('no-NO')} kr</strong>
					</p>
				</section>
			{/each}
		</div>

	{:else}
		<!-- Visning, bare når en divisjon er valgt -->
		<div class="flex gap-6 border-b border-line" role="group" aria-label="Visning">
			{#each [['totalt', 'Poengstilling'], ['runder', 'Runder'], ['baner', 'Hull']] as [v, label]}
				<button
					onclick={() => (selectedView = v as 'totalt' | 'runder' | 'baner')}
					aria-pressed={selectedView === v}
					class="-mb-px min-h-11 cursor-pointer border-b-[3px] py-2 font-bold transition-colors {selectedView === v
						? 'border-clay-text text-ink'
						: 'border-transparent text-muted hover:text-ink'}"
				>
					{label}
				</button>
			{/each}
		</div>

	<!-- ── POENGSTILLING ── -->
	{#if selectedView === 'totalt'}
		<p class="text-muted">
			Topp {countingRounds} av {roundCount} runder teller. Sammenlagtpremie: <strong class="text-ink">{calcPot(selectedDiv).toLocaleString('no-NO')} kr</strong>
		</p>
		<div class="overflow-x-auto rounded-md border border-line">
			<table class="w-full text-base">
				<thead>
					<tr class="border-b border-line bg-panel">
						<th class="sticky left-0 z-10 w-12 bg-panel px-4 py-3 text-left font-bold">#</th>
						<th class="sticky left-12 z-10 min-w-36 bg-panel px-4 py-3 text-left font-bold">Navn</th>
						{#each data.rounds as round}
							<th class="min-w-16 px-3 py-3 text-center font-bold">
								<div>R{round.roundNumber}</div>
								<div class="text-[14px] font-normal text-muted">{fmtDate(round.date)}</div>
							</th>
						{/each}
						<th class="min-w-20 px-4 py-3 text-center font-bold">Totalt</th>
					</tr>
				</thead>
				<tbody>
					{#each standings as player}
						{@const isPodium = player.position <= 3}
						{@const dropped = player.dropped}
						<tr class="border-b border-line last:border-0">
							<td class="sticky left-0 z-10 bg-bg px-4 py-3 {isPodium ? 'date text-[20px]' : 'text-muted'}">{player.position}</td>
							<td class="sticky left-12 z-10 bg-bg px-4 py-3 {isPodium ? 'font-bold' : ''}">{player.name}</td>
							{#each player.roundPoints as pts, ri}
								<td class="px-3 py-3 text-center {dropped.has(ri) || pts == null ? 'text-muted3' : ''}">
									{#if dropped.has(ri) && pts != null}
										<span class="line-through">({pts})</span>
									{:else}
										{pts ?? '–'}
									{/if}
								</td>
							{/each}
							<td class="px-4 py-3 text-center font-bold">{player.total}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p class="text-[15px] text-muted">Poengene er beregnet av Tjing. Vinneren av en runde får 100 poeng, øvrige proporsjonal under. Overstrøkne runder teller ikke.</p>

	<!-- ── RUNDER ── -->
	{:else if selectedView === 'runder'}
		<div class="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Runde">
			{#each data.rounds as round}
				{@render pill(selectedRound === round.roundNumber, `R${round.roundNumber}`, () => (selectedRound = round.roundNumber), fmtDate(round.date))}
			{/each}
		</div>

		{#if roundDivision}
			{@const roundPrize = roundDivision.players.length * 30}
			<p class="text-muted">
				Rundevinnerpremie: <strong class="text-ink">{roundPrize} kr</strong>
				<span class="block text-[15px]">{roundDivision.players.length} påmeldte × 30 kr. Faktisk beløp kan avvike noe på grunn av gebyrer.</span>
			</p>
			<div class="overflow-x-auto rounded-md border border-line">
				<table class="w-full text-[15px]">
					<thead>
						<tr class="border-b border-line bg-panel">
							<th class="sticky left-0 z-10 w-10 bg-panel px-3 py-3 text-center font-bold">#</th>
							<th class="sticky left-10 z-10 min-w-36 bg-panel px-4 py-3 text-left font-bold">Navn</th>
							{#each data.holePars as par, i}
								<th class="min-w-11 px-1.5 py-3 text-center">
									<div class="font-bold">{i + 1}</div>
									<div class="text-[13px] font-normal text-muted">p{par}</div>
									<div class="text-[13px] font-normal text-muted">{data.holeMeters[i]}m</div>
								</th>
							{/each}
							<th class="min-w-16 px-3 py-3 text-center font-bold">Total</th>
							<th class="min-w-14 px-3 py-3 text-center font-bold">±par</th>
						</tr>
					</thead>
					<tbody>
						{#each roundDivision.players as player}
							{@const totalDiff = player.scores.reduce<number>((acc, s, hi) => s != null ? acc + s - data.holePars[hi] : acc, 0)}
							<tr class="border-b border-line last:border-0">
								<td class="sticky left-0 z-10 bg-bg px-3 py-2.5 text-center font-bold text-muted">{player.place}</td>
								<td class="sticky left-10 z-10 bg-bg px-4 py-2.5 font-semibold">{player.name}</td>
								{#each player.scores as score, hi}
									{@const diff = score != null ? score - data.holePars[hi] : null}
									<td class="px-1 py-2.5 text-center">
										{#if score != null && diff != null}
											<span class="inline-flex h-7 w-7 items-center justify-center rounded text-[14px] font-bold score-{scoreClass(diff)}">{score}</span>
										{:else}
											<span class="text-muted3">–</span>
										{/if}
									</td>
								{/each}
								<td class="px-3 py-2.5 text-center font-bold">{player.total}</td>
								<td class="px-3 py-2.5 text-center font-bold {totalDiff > 0 ? 'text-clay-text' : totalDiff === 0 ? 'text-muted' : ''}">{fmtDiff(totalDiff)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>

			<div class="flex flex-wrap gap-x-4 gap-y-2 text-[15px] text-muted">
				<span class="flex items-center gap-1.5"><span class="inline-block h-4 w-4 rounded score-eagle"></span> Eagle</span>
				<span class="flex items-center gap-1.5"><span class="inline-block h-4 w-4 rounded score-birdie"></span> Birdie</span>
				<span class="flex items-center gap-1.5"><span class="inline-block h-4 w-4 rounded border border-line score-par"></span> Par</span>
				<span class="flex items-center gap-1.5"><span class="inline-block h-4 w-4 rounded score-bogey"></span> Bogey</span>
				<span class="flex items-center gap-1.5"><span class="inline-block h-4 w-4 rounded score-double"></span> Dobbelt bogey</span>
				<span class="flex items-center gap-1.5"><span class="inline-block h-4 w-4 rounded score-triple"></span> Trippel+</span>
			</div>
		{:else}
			<p class="border-y border-line py-12 text-center text-muted">Ingen data for {selectedDiv} i runde {selectedRound}.</p>
		{/if}

	<!-- ── HULL ── -->
	{:else}
		<p class="text-[15px] text-muted">Rangert etter vanskelighet. Basert på alle scorer i {selectedDiv} over {roundCount} runder.</p>
		<div class="overflow-x-auto rounded-md border border-line">
			<table class="w-full text-base">
				<thead>
					<tr class="border-b border-line bg-panel">
						<th class="px-4 py-3 text-left font-bold">Hull</th>
						<th class="px-4 py-3 text-center font-bold">Par</th>
						<th class="px-4 py-3 text-center font-bold">Meter</th>
						<th class="px-4 py-3 text-center font-bold">Snittscore</th>
						<th class="px-4 py-3 text-center font-bold">±par</th>
						<th class="min-w-48 px-4 py-3 text-left font-bold">Vanskelighet</th>
					</tr>
				</thead>
				<tbody>
					{#each sortedHoleStats as h}
						{@const isHard = (h.avgVsPar ?? 0) > 0}
						<tr class="border-b border-line last:border-0">
							<td class="px-4 py-3 font-bold">Hull {h.hole}</td>
							<td class="px-4 py-3 text-center text-muted">{h.par}</td>
							<td class="px-4 py-3 text-center text-muted">{h.meters} m</td>
							<td class="px-4 py-3 text-center">{h.avg != null ? h.avg.toFixed(2) : '–'}</td>
							<td class="px-4 py-3 text-center font-bold {isHard ? 'text-clay-text' : 'text-muted'}">
								{h.avgVsPar != null ? (h.avgVsPar >= 0 ? '+' : '') + h.avgVsPar.toFixed(2) : '–'}
							</td>
							<td class="px-4 py-3">
								{#if h.avgVsPar != null}
									<div class="h-2 overflow-hidden rounded-full bg-line">
										<div
											class="h-full rounded-full {isHard ? 'bg-clay' : 'bg-green-2 dark:bg-link'}"
											style="width: {Math.min(100, Math.abs(h.avgVsPar) / maxAbsAvgVsPar * 100)}%"
										></div>
									</div>
								{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}

	{/if}
</div>

<style>
	/* Scorefarger er data, ikke tema: like i begge modusene */
	:global(.score-eagle)  { background: #2563EB; color: #FFFFFF; }
	:global(.score-birdie) { background: #2E5440; color: #FFFFFF; }
	:global(.score-par)    { background: transparent; color: var(--ink); }
	:global(.score-bogey)  { background: #FBBF24; color: #1A1F1B; }
	:global(.score-double) { background: #C2562A; color: #FFFFFF; }
	:global(.score-triple) { background: #B91C1C; color: #FFFFFF; }
</style>
