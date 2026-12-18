<script lang="ts">
	interface Props {
		title: string;
		date: string;
		description: string;
		course?: string;
		link?: string;
		linkText?: string;
		ended?: boolean;
		resultsLink?: string;
		// Stablet som på mobil, f.eks. i forhåndsvisningen i admin
		stacked?: boolean;
	}

	let { title, date, description, course, link, linkText, ended = false, resultsLink, stacked = false }: Props = $props();

	const external = $derived(link?.startsWith('http') ?? false);
</script>

<!-- Rad: dato i Bricolage og clay, tittel, én linje beskrivelse, skillelinje under -->
<li data-event={title} class="grid gap-x-8 gap-y-2 border-b border-line py-6 {stacked ? '' : 'sm:grid-cols-[11rem_1fr_auto] sm:items-baseline'}">
	<p class="date {ended ? 'text-muted3' : ''}">{date}</p>
	<div>
		<h3 class="text-[22px] leading-snug font-bold">{title}</h3>
		<p class="mt-1 text-muted">{description}{#if course}<span class="text-muted3"> · {course}</span>{/if}</p>
	</div>
	<div class="flex flex-wrap gap-x-5 gap-y-1 {stacked ? '' : 'sm:justify-end'}">
		{#if resultsLink}
			<a href={resultsLink} class="link inline-flex min-h-11 items-center">Resultater</a>
		{/if}
		{#if link}
			<a
				href={link}
				target={external ? '_blank' : undefined}
				rel={external ? 'noopener noreferrer' : undefined}
				class="link inline-flex min-h-11 items-center whitespace-nowrap"
			>
				{linkText ?? 'Les mer'}<span class="sr-only"> om {title}{external ? ' (åpnes i ny fane)' : ''}</span>
			</a>
		{:else if !ended}
			<span class="inline-flex min-h-11 items-center text-muted3">Mer info kommer</span>
		{/if}
	</div>
</li>
