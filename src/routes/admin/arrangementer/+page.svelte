<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import AdminHeader from '$lib/components/admin/AdminHeader.svelte';
	import Badge from '$lib/components/admin/Badge.svelte';

	let { data } = $props();
	const tabs = [
		{ id: 'kommende', label: 'Kommende' },
		{ id: 'utkast', label: 'Utkast' },
		{ id: 'tidligere', label: 'Tidligere' }
	] as const;
	const tab = $derived((page.url.searchParams.get('fane') as (typeof tabs)[number]['id']) ?? 'kommende');
	let query = $state('');

	const count = (id: string) => data.rows.filter((r) => r.tab === id).length;
	const shown = $derived(
		data.rows.filter((r) => (query ? true : r.tab === tab) && (!query || `${r.title} ${r.sub}`.toLowerCase().includes(query.toLowerCase())))
	);
	const copyable = $derived(data.rows.filter((r) => r.year === data.lastYear));

	function select(id: string) {
		query = '';
		goto(`?fane=${id}`, { replaceState: true, noScroll: true, keepFocus: true });
	}
</script>

<AdminHeader title="Arrangementer">
	<a href="/admin/arrangementer/nytt" class="a-btn a-btn-primary">+ Nytt arrangement</a>
</AdminHeader>

<main class="flex flex-col gap-5 p-5 sm:p-8">
	<div class="flex flex-wrap items-center gap-4">
		<div role="tablist" aria-label="Filter" class="flex gap-1 rounded-full bg-[#E9E6DC] p-1">
			{#each tabs as t (t.id)}
				<button
					role="tab"
					aria-selected={!query && tab === t.id}
					onclick={() => select(t.id)}
					class="min-h-10 cursor-pointer rounded-full px-4 font-semibold {!query && tab === t.id ? 'bg-white font-bold' : 'text-[#3B423D]'}"
				>
					{t.label} ({count(t.id)})
				</button>
			{/each}
		</div>
		<label class="ml-auto max-w-[360px] flex-[1_1_240px]">
			<span class="sr-only">Søk i arrangementer</span>
			<input class="a-in" type="search" placeholder="Søk i arrangementer" bind:value={query} />
		</label>
	</div>

	{#if shown.length}
		<div class="overflow-x-auto rounded-xl border border-[#E0DCCF] bg-white">
			<table class="w-full min-w-[760px] border-collapse text-left">
				<thead class="bg-[#F9F8F4] text-[14px] text-[#5A615B]">
					<tr>
						<th scope="col" class="w-[36%] px-4 py-3 font-semibold">Arrangement</th>
						<th scope="col" class="px-4 py-3 font-semibold">Dato</th>
						<th scope="col" class="px-4 py-3 font-semibold">Type</th>
						<th scope="col" class="px-4 py-3 font-semibold">Påmelding</th>
						<th scope="col" class="px-4 py-3 font-semibold">Status</th>
					</tr>
				</thead>
				<tbody>
					{#each shown as r (r.id)}
						<tr class="border-t border-[#EAE6DA]">
							<th scope="row" class="px-4 py-3.5 font-normal">
								<a href="/admin/arrangementer/{r.id}" class="font-bold !text-[#1A1F1B]">{r.title}</a>
								{#if r.sub}<div class="text-[14px] text-[#5A615B]">{r.sub}</div>{/if}
							</th>
							<td class="px-4 py-3.5">{r.date}</td>
							<td class="px-4 py-3.5">{r.type}</td>
							<td class="px-4 py-3.5">{r.registration}</td>
							<td class="px-4 py-3.5"><Badge badge={r.badge} /></td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{:else}
		<p class="a-card text-[#5A615B]">{query ? `Ingen treff på «${query}».` : 'Ingen arrangementer her.'}</p>
	{/if}

	{#if copyable.length}
		<form method="POST" action="/admin/arrangementer/nytt?/kopier" class="flex flex-wrap items-center gap-4 rounded-xl border border-dashed border-[#C9C4B4] bg-white p-5">
			<label class="flex flex-[1_1_300px] flex-col gap-2">
				<span>Skal du sette opp neste sesong? Kopier et arrangement fra {data.lastYear}, så får du samme oppsett med nye datoer.</span>
				<select name="from" class="a-in max-w-md">
					{#each copyable as r (r.id)}<option value={r.id}>{r.title}</option>{/each}
				</select>
			</label>
			<button class="a-btn a-btn-outline">Kopier fra {data.lastYear}</button>
		</form>
	{/if}
</main>
