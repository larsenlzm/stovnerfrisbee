<script lang="ts">
	import type { Snippet } from 'svelte';
	let { title, crumb, children }: { title: string; crumb?: { href: string; label: string }; children?: Snippet } = $props();
</script>

<header class="flex flex-wrap items-center gap-4 border-b border-[#E0DCCF] bg-white px-5 py-4 sm:px-8">
	<div class="grow">
		{#if crumb}
			<nav aria-label="Brødsmuler" class="text-[14px] text-[#5A615B]"><a href={crumb.href} class="!text-[#5A615B]">{crumb.label}</a> / {title}</nav>
		{/if}
		<h1 class="font-display text-[26px] leading-tight font-extrabold sm:text-[30px]">{title}</h1>
	</div>
	{@render children?.()}
</header>
