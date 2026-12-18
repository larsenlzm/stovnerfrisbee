<script lang="ts">
	import ShareMeta from './ShareMeta.svelte';

	interface Props {
		eyebrow?: string;
		title: string;
		subtitle?: string;
		image?: string;
		alt?: string;
		position?: string;
		backHref?: string;
		backLabel?: string;
	}

	let { eyebrow, title, subtitle, image, alt, position = 'object-center', backHref, backLabel }: Props = $props();
</script>

<ShareMeta title={`${title} · Stovner Frisbeeklubb`} description={subtitle} {image} {alt} />

<!-- Stor overskrift som dominerer, valgfritt bilde (4:5) til høyre -->
<header data-track-section="page-header" class="wrap pt-12 pb-14 md:pt-20 md:pb-20">
	{#if backHref}
		<a href={backHref} class="link mb-6 inline-flex min-h-11 items-center">
			<span aria-hidden="true" class="mr-1.5">←</span>{backLabel}
		</a>
	{/if}
	<div class="grid gap-10 {image ? 'md:grid-cols-[1.6fr_1fr] md:items-center md:gap-16' : ''}">
		<div class="max-w-3xl">
			{#if eyebrow}
				<p class="label mb-4">{eyebrow}</p>
			{/if}
			<h1 class="h1">{title}</h1>
			{#if subtitle}
				<p class="mt-6 max-w-[38rem] text-xl text-muted">{subtitle}</p>
			{/if}
		</div>
		{#if image}
			<div class="ph aspect-[4/5] max-md:aspect-[3/2]">
				<img src={image} alt={alt ?? ''} class={position} fetchpriority="high" />
			</div>
		{/if}
	</div>
</header>
