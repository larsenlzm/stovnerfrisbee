<script lang="ts">
	// MOCKUP – mørkegrønt toppfelt for ligaens undersider (samme uttrykk som ligasiden)
	interface Props {
		title: string;
		subtitle?: string;
		meta?: string;
		backHref?: string;
		backLabel?: string;
	}
	let { title, subtitle, meta, backHref, backLabel }: Props = $props();
</script>

<section class="bg-[var(--color-primary-dark)] text-white dark:bg-[var(--color-surface-2)] dark:text-[var(--color-text)]">
	<div class="mx-auto max-w-6xl px-4 pt-8 pb-12">
		{#if backHref}
			<a href={backHref} class="text-sm text-white/75 hover:text-white hover:underline dark:text-[var(--color-muted)]">← {backLabel}</a>
		{/if}
		<h1 class="mt-6 text-[clamp(40px,8vw,64px)] leading-[0.95] font-extrabold tracking-[-0.03em]">{title}</h1>
		{#if subtitle}
			<p class="mt-4 text-xl text-white/85 dark:text-[var(--color-muted)]">{subtitle}</p>
		{/if}
		{#if meta}
			<p class="mt-1 text-white/70 dark:text-[var(--color-muted)]">{meta}</p>
		{/if}
	</div>
</section>
