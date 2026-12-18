<script lang="ts">
	import AdminHeader from '$lib/components/admin/AdminHeader.svelte';
	import Badge from '$lib/components/admin/Badge.svelte';
	let { data } = $props();
</script>

<AdminHeader title="Styret">
	<a href="/admin/styret/nytt" class="a-btn a-btn-primary">+ Nytt styremedlem</a>
</AdminHeader>

<main class="flex flex-col gap-5 p-5 sm:p-8">
	<p class="max-w-2xl text-[#5A615B]">Vises på Om klubben i denne rekkefølgen. Endringer vises på nettsiden etter at en godkjenner har publisert dem.</p>
	<ul class="a-card gap-0 p-0">
		{#each data.members as m (m.id)}
			<li class="flex flex-wrap items-center gap-4 border-b border-[#EAE6DA] px-5 py-3 last:border-0">
				<img src="/admin/styret/{m.id}/bilde?v={m.v}" alt="" class="size-14 rounded-full bg-[#E9E6DC] object-cover" />
				<span class="flex-[1_1_200px]">
					<a href="/admin/styret/{m.id}" class="font-bold !text-[#1A1F1B]">{m.name}</a><br />
					<span class="text-[14px] text-[#5A615B]">{m.role}{m.email ? ` · ${m.email}` : ''}</span>
				</span>
				<Badge badge={m.badge} />
			</li>
		{/each}
	</ul>
	{#if data.removed.length}
		<details class="a-card">
			<summary class="cursor-pointer font-bold">Tatt ned ({data.removed.length})</summary>
			<ul>{#each data.removed as m (m.id)}<li><a href="/admin/styret/{m.id}">{m.name}</a></li>{/each}</ul>
		</details>
	{/if}
</main>
