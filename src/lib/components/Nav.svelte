<script lang="ts">
	import { page } from '$app/stores';
	import { navLinks } from '$lib/data/content';
	import { track, setThemeProperty } from '$lib/analytics';

	let menuOpen = $state(false);
	let dark = $state(false);

	const links = navLinks.filter((l) => !l.cta);
	const cta = navLinks.find((l) => l.cta);

	// Skriptet i app.html har allerede satt .dark ut fra lagret valg eller systemet
	$effect(() => {
		dark = document.documentElement.classList.contains('dark');
	});

	function toggleTheme(source: 'header' | 'mobile-menu') {
		dark = !dark;
		const theme = dark ? 'dark' : 'light';
		setThemeProperty(theme);
		track('theme_toggle', { to: theme, source });
		document.documentElement.classList.toggle('dark', dark);
		try {
			localStorage.setItem('theme', dark ? 'dark' : 'light');
		} catch {
			// Privat modus o.l.: valget gjelder bare denne visningen
		}
	}

	function closeMenu() {
		menuOpen = false;
	}

	const isCurrent = (href: string) => $page.url.pathname === href || $page.url.pathname.startsWith(`${href}/`);
</script>

{#snippet themeIcon()}
	{#if dark}
		<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
			<circle cx="12" cy="12" r="4" />
			<path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
		</svg>
	{:else}
		<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
			<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
		</svg>
	{/if}
{/snippet}

<header data-track-section="header" class="sticky top-0 z-50 border-b border-line bg-bg text-ink">
	<div class="wrap flex min-h-[70px] items-center gap-6 py-3">
		<a href="/" class="flex grow items-center gap-3 text-ink no-underline" onclick={closeMenu}>
			<img src="/stovnerlogo.jpg" alt="" width="44" height="44" class="size-11 rounded-full dark:invert" />
			<span class="text-[17px] font-bold max-sm:sr-only">Stovner Frisbeeklubb</span>
		</a>

		<nav aria-label="Hovedmeny" class="flex items-center gap-[22px]">
			<ul class="hidden items-center gap-[22px] text-[17px] min-[900px]:flex">
				{#each links as link}
					<li>
						<a
							href={link.href}
							aria-current={isCurrent(link.href) ? 'page' : undefined}
							class="block py-2.5 text-ink no-underline hover:shadow-[inset_0_-3px_0_var(--line)] {isCurrent(link.href)
								? 'font-bold shadow-[inset_0_-3px_0_var(--clay-text)] hover:shadow-[inset_0_-3px_0_var(--clay-text)]'
								: ''}"
						>
							{link.label}
						</a>
					</li>
				{/each}
			</ul>
			{#if cta}
				<a href={cta.href} data-track="nav" class="btn btn-clay min-h-11 whitespace-nowrap px-[18px] py-2.5 text-[17px]">
					{cta.label}
				</a>
			{/if}
			<button
				onclick={() => toggleTheme('header')}
				aria-label="Mørk modus"
				aria-pressed={dark}
				class="hidden size-11 cursor-pointer place-items-center rounded-full border border-line text-ink hover:bg-panel min-[900px]:grid"
			>
				{@render themeIcon()}
			</button>
			<button
				onclick={() => {
					menuOpen = !menuOpen;
					if (menuOpen) track('mobile_menu_open');
				}}
				aria-label="Meny"
				aria-expanded={menuOpen}
				aria-controls="mobilmeny"
				class="-mr-2 grid size-11 cursor-pointer place-items-center text-ink min-[900px]:hidden"
			>
				<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
					{#if menuOpen}
						<path d="M6 6l12 12M18 6L6 18" />
					{:else}
						<path d="M4 7h16M4 12h16M4 17h16" />
					{/if}
				</svg>
			</button>
		</nav>
	</div>

	{#if menuOpen}
		<div id="mobilmeny" data-track-section="mobile-menu" class="border-t border-line bg-bg pb-6 min-[900px]:hidden">
			<ul class="wrap">
				{#each [{ href: '/', label: 'Hjem' }, ...links] as link}
					<li>
						<a
							href={link.href}
							onclick={closeMenu}
							aria-current={(link.href === '/' ? $page.url.pathname === '/' : isCurrent(link.href)) ? 'page' : undefined}
							class="flex min-h-14 items-center border-b border-line text-lg text-ink no-underline aria-[current=page]:font-bold aria-[current=page]:text-clay-text"
						>
							{link.label}
						</a>
					</li>
				{/each}
				<li>
					<button
						onclick={() => toggleTheme('mobile-menu')}
						aria-pressed={dark}
						class="flex min-h-14 w-full cursor-pointer items-center gap-3 border-b border-line text-left text-lg text-ink"
					>
						{@render themeIcon()}
						Mørk modus
					</button>
				</li>
			</ul>
		</div>
	{/if}
</header>
