<script lang="ts">
	import AdminHeader from '$lib/components/admin/AdminHeader.svelte';
	import Badge from '$lib/components/admin/Badge.svelte';
	import { enhance } from '$app/forms';
	import { untrack } from 'svelte';

	let { data, form } = $props();
	// Hva som er krysset av. Starter med forslaget fra serveren og følger nye data etter publisering.
	// Valget du har gjort, beholdes når listen oppdateres etter publisering.
	const suggest = (prev: Record<string, boolean>) => Object.fromEntries(data.changes.map((c) => [c.key, prev[c.key] ?? c.selected]));
	let picked: Record<string, boolean> = $state(untrack(() => suggest({})));
	$effect.pre(() => {
		data.changes;
		untrack(() => (picked = suggest(picked)));
	});
	const count = $derived(data.changes.filter((c) => picked[c.key] && !c.problems.length).length);
	let busy = $state(false);
	const submitting = () => {
		busy = true;
		return async ({ update }: { update: () => Promise<void> }) => {
			await update();
			busy = false;
		};
	};
	const statusText = (c: (typeof data.changes)[number]) =>
		c.removeRequested ? `Ta ned · bedt om av ${c.updatedBy}` : c.status === 'pending' ? `Sendt til godkjenning av ${c.updatedBy}` : `Utkast, ikke sendt · endret av ${c.updatedBy}`;
	const firstName = $derived(data.admin?.name.split(/[\s@]/)[0] ?? '');
	const approver = $derived(data.admin?.role === 'approver');
</script>

<AdminHeader title="Hei, {firstName}" />

<main class="flex flex-col gap-6 p-5 sm:p-8">
	<section aria-label="Snarveier" class="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(220px,1fr))]">
		<a href="/admin/arrangementer/nytt" class="flex min-h-24 flex-col gap-1 rounded-xl bg-clay p-5 !text-white no-underline hover:bg-clay-dark">
			<strong class="text-[18px]">+ Nytt arrangement</strong><span class="text-[15px]">Turnering, liga eller ukentlig</span>
		</a>
		<a href="/admin/banestatus" class="flex flex-col gap-1 rounded-xl border border-[#E0DCCF] bg-white p-5 !text-[#1A1F1B] no-underline hover:border-[#1F3D2B]">
			<strong class="text-[18px]">Endre banestatus</strong><span class="text-[15px] text-[#5A615B]">Åpen, stengt eller vinterpause</span>
		</a>
		<a href="/admin/styret" class="flex flex-col gap-1 rounded-xl border border-[#E0DCCF] bg-white p-5 !text-[#1A1F1B] no-underline hover:border-[#1F3D2B]">
			<strong class="text-[18px]">Styret</strong><span class="text-[15px] text-[#5A615B]">Navn, roller og bilder</span>
		</a>
	</section>

	{#if form?.message}
		<p role="status" class="rounded-lg p-3 {form.failed ? 'a-draft' : 'a-published'}">{form.message}</p>
	{/if}

	{#if approver && data.changes.length}
		<section class="a-card border-peach" aria-labelledby="klar">
			<form method="POST" action="?/publiserValgte" use:enhance={submitting} class="flex flex-col gap-3">
				<div class="flex flex-wrap items-center justify-between gap-3">
					<h2 id="klar" class="text-[20px] font-bold">Ikke publisert ({data.changes.length})</h2>
					<button class="a-btn a-btn-primary" disabled={busy || count === 0}>{busy ? 'Publiserer …' : `Publiser valgte (${count})`}</button>
				</div>
				<p class="text-[15px] text-[#5A615B]">Det som er sendt til godkjenning og dine egne utkast er valgt. Alt publiseres samlet, og nettsiden bygges én gang.</p>
				<ul>
					{#each data.changes as c (c.key)}
						<li class="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-[#EAE6DA] py-3 last:border-0">
							<label class="flex min-h-11 flex-[1_1_260px] items-center gap-3">
								<input type="checkbox" name="item" value={c.key} class="size-5 shrink-0 accent-green" bind:checked={picked[c.key]} disabled={c.problems.length > 0} />
								<span>
									<span class="text-[14px] text-[#5A615B]">{c.kindLabel}</span><br />
									<strong>{c.title}</strong><br />
									<span class="text-[14px] text-[#5A615B]">{statusText(c)}</span>
									{#if c.problems.length}<br /><span class="text-[14px] text-[#7A2E0E]">Kan ikke publiseres: {c.problems.join(', ')}</span>{/if}
								</span>
							</label>
							<a href={c.href} class="a-btn a-btn-outline">Åpne</a>
						</li>
					{/each}
				</ul>
			</form>
		</section>
	{:else if data.pending.length}
		<section class="a-card border-peach" aria-labelledby="venter">
			<h2 id="venter" class="text-[20px] font-bold">Venter på godkjenning ({data.pending.length})</h2>
			<ul>
				{#each data.pending as p (p.href)}
					<li class="flex flex-wrap items-center gap-4 border-b border-[#EAE6DA] py-3 last:border-0">
						<span class="w-28 text-[14px] text-[#5A615B]">{p.kind}</span>
						<span class="flex-[1_1_200px]"><strong>{p.title}</strong>{#if p.removal} <span class="text-[#7A2E0E]">(ta ned)</span>{/if}<br /><span class="text-[14px] text-[#5A615B]">Sendt av {p.by}</span></span>
						<a href={p.href} class="a-btn {approver ? 'a-btn-primary' : 'a-btn-outline'}">{approver ? 'Se over og publiser' : 'Åpne'}</a>
					</li>
				{/each}
			</ul>
		</section>
	{/if}

	<div class="flex flex-wrap items-start gap-6">
		<section class="a-card min-w-0 flex-[2_1_460px]" aria-labelledby="neste">
			<div class="flex items-baseline justify-between gap-3">
				<h2 id="neste" class="text-[20px] font-bold">Neste arrangementer</h2>
				<a href="/admin/arrangementer">Se alle</a>
			</div>
			{#if data.upcoming.length}
				<ul>
					{#each data.upcoming as e (e.id)}
						<li class="flex flex-wrap items-center gap-4 border-b border-[#EAE6DA] py-3 last:border-0">
							<span class="w-28 font-display font-extrabold text-clay-text">{e.date}</span>
							<span class="flex-[1_1_200px]"><a href="/admin/arrangementer/{e.id}" class="font-bold !text-[#1A1F1B]">{e.title}</a>{#if e.missing}<br /><span class="text-[14px] text-[#5A615B]">{e.missing}</span>{/if}</span>
							<Badge badge={e.badge} />
						</li>
					{/each}
				</ul>
			{:else}
				<p class="text-[#5A615B]">Ingen kommende arrangementer med dato.</p>
			{/if}
			{#if data.drafts}
				<p class="text-[15px]"><a href="/admin/arrangementer?fane=utkast">{data.drafts} utkast</a> er ikke sendt til godkjenning.</p>
			{/if}
		</section>

		<section class="a-card min-w-0 flex-[1_1_280px]" aria-labelledby="status">
			<h2 id="status" class="text-[20px] font-bold">Banestatus</h2>
			<ul class="flex flex-col gap-3">
				{#each data.status as c (c.name)}
					<li class="flex items-center justify-between gap-3">
						<span>{c.name}{#if c.changed} <span class="text-[14px] text-[#5A615B]">(endring venter)</span>{/if}</span>
						<span class="a-badge {c.open ? 'a-published' : 'a-draft'}">{c.label}</span>
					</li>
				{/each}
			</ul>
			<p class="border-t border-[#EAE6DA] pt-3 text-[14px] text-[#5A615B]">Stengt bane og vinterpause vises som stripe på forsiden og på Banene.</p>
		</section>
	</div>
</main>
