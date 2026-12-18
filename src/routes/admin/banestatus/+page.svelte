<script lang="ts">
	import { untrack } from 'svelte';
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import AdminHeader from '$lib/components/admin/AdminHeader.svelte';
	import Badge from '$lib/components/admin/Badge.svelte';
	import type { CourseState } from '$lib/content/types';

	let { data, form } = $props();
	const approver = $derived(page.data.admin?.role === 'approver');

	const STATES: { id: CourseState; label: string; sub: string }[] = [
		{ id: 'open', label: 'Åpen', sub: 'Ingen stripe på nettsiden' },
		{ id: 'closed', label: 'Stengt', sub: 'F.eks. turnering eller vedlikehold' },
		{ id: 'winter', label: 'Vinterpause', sub: 'Kurvene er tatt ned' }
	];

	// Én redigerbar kopi per bane, oppdatert når serveren sender nye data
	let edits = $state(untrack(() => data.courses.map((c) => ({ ...c.data }))));
	$effect.pre(() => {
		const fresh = data.courses;
		untrack(() => (edits = fresh.map((c) => ({ ...c.data }))));
	});
	let busy = $state(false);
	const submitting = () => {
		busy = true;
		return async ({ update }: { update: (o?: { reset?: boolean }) => Promise<void> }) => {
			await update({ reset: false });
			busy = false;
		};
	};
</script>

<AdminHeader title="Banestatus" />

<main class="flex flex-col gap-6 p-5 sm:p-8">
	<p class="max-w-2xl text-[#5A615B]">
		Stengt bane og vinterpause vises som en stripe øverst på nettsiden og på Banene. Arrangementer på banen i dag eller i morgen vises
		automatisk og går foran vinterpause.
	</p>

	{#each data.courses as c, i (c.id)}
		{@const e = edits[i]}
		<form method="POST" action="?/lagre" use:enhance={submitting} class="a-card" aria-labelledby="bane-{c.id}">
			<input type="hidden" name="id" value={c.id} />
			<div class="flex flex-wrap items-center gap-3">
				<h2 id="bane-{c.id}" class="grow text-[20px] font-bold">{c.name}</h2>
				{#if c.badge}<Badge badge={c.badge} />{/if}
			</div>

			{#if form?.id === c.id && form.message}
				<p role="status" class="rounded-lg p-3 {'error' in form ? 'a-draft' : 'a-published'}">{form.message}</p>
			{/if}

			<fieldset class="grid gap-2.5 [grid-template-columns:repeat(auto-fit,minmax(180px,1fr))]">
				<legend class="sr-only">Status for {c.name}</legend>
				{#each STATES as s (s.id)}
					<label class="flex min-h-16 cursor-pointer gap-3 rounded-[10px] px-3.5 py-3 {e.state === s.id ? 'border-2 border-green bg-[#EEF3EF]' : 'm-px border border-[#C9C4B4] bg-white'}">
						<input type="radio" name="state" value={s.id} bind:group={e.state} class="mt-0.5 size-5 accent-green" />
						<span><strong class="block">{s.label}</strong><span class="text-[14px] text-[#5A615B]">{s.sub}</span></span>
					</label>
				{/each}
			</fieldset>

			{#if e.state !== 'open'}
				<label class="a-lb">Tekst i stripen <span class="a-hint">Kort, f.eks. «Kurvene er tatt ned for vinteren. Vi åpner igjen i slutten av mars.»</span>
					<input class="a-in" name="message" bind:value={e.message} maxlength="160" />
				</label>
				<div class="flex flex-wrap gap-4">
					<label class="a-lb flex-[1_1_180px]">Fra (valgfritt)
						<input class="a-in" type="date" name="from" bind:value={e.from} />
					</label>
					<label class="a-lb flex-[1_1_180px]">Til og med (valgfritt)
						<input class="a-in" type="date" name="to" bind:value={e.to} min={e.from} />
					</label>
				</div>
				<div>
					<div class="mb-2 text-[14px] font-bold tracking-[0.04em] text-[#5A615B] uppercase">Slik ser stripen ut</div>
					<p class="rounded-lg bg-peach px-4 py-3 text-[17px] text-peach-ink">
						<span class="mr-1.5 font-bold tracking-[0.04em] uppercase">{e.state === 'winter' ? 'Vinterstengt' : 'Stengt'}:</span>
						<span class="font-bold">{c.name}</span>. {e.message || 'Teksten vises her.'}
					</p>
				</div>
			{/if}

			<div class="flex flex-wrap gap-3">
				<button class="a-btn a-btn-outline" disabled={busy}>Lagre</button>
				{#if approver}
					<button class="a-btn a-btn-primary" formaction="?/publiser" disabled={busy}>Publiser</button>
					{#if c.pending}<button class="a-btn a-btn-outline" formaction="?/avvis" disabled={busy}>Send tilbake</button>{/if}
				{:else}
					<button class="a-btn a-btn-primary" name="send" value="1" disabled={busy}>Send til godkjenning</button>
				{/if}
			</div>
			{#if c.updatedBy}<p class="text-[14px] text-[#5A615B]">Sist endret av {c.updatedBy}</p>{/if}
		</form>
	{/each}
</main>
