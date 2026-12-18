<script lang="ts">
	import { page } from '$app/state';

	let { data, children } = $props();
	let menuOpen = $state(false);

	const links = [
		{ href: '/admin', label: 'Oversikt' },
		{ href: '/admin/arrangementer', label: 'Arrangementer' },
		{ href: '/admin/banestatus', label: 'Banestatus' },
		{ href: '/admin/styret', label: 'Styret' }
	];
	const isActive = (href: string) => (href === '/admin' ? page.url.pathname === '/admin' : page.url.pathname.startsWith(href));
	const firstName = $derived(data.admin?.name.split(/[\s@]/)[0] ?? '');
</script>

<svelte:head>
	<meta name="robots" content="noindex, nofollow" />
	<title>Admin · Stovner Frisbeeklubb</title>
</svelte:head>

{#if !data.admin}
	<div class="admin min-h-dvh">{@render children()}</div>
{:else}
	<div class="admin flex min-h-dvh flex-col min-[900px]:flex-row">
		<nav aria-label="Admin" class="flex shrink-0 flex-col gap-1.5 bg-green px-4 py-4 text-[#F2F0E8] min-[900px]:w-[232px] min-[900px]:py-6">
			<div class="flex items-center gap-2.5 px-1.5 min-[900px]:pb-5">
				<img src="/stovnerlogo.jpg" alt="" class="size-9 shrink-0 rounded-full" />
				<span class="flex-1 leading-tight font-bold">Stovner Frisbee<br /><span class="text-[14px] font-normal text-on-green">Admin</span></span>
				<button
					type="button"
					class="a-btn min-[900px]:hidden"
					style="color:#F2F0E8;border:1.5px solid #C9D8CC"
					aria-expanded={menuOpen}
					aria-controls="adminmeny"
					onclick={() => (menuOpen = !menuOpen)}>Meny</button
				>
			</div>
			<div id="adminmeny" class="{menuOpen ? 'flex' : 'hidden'} flex-1 flex-col gap-1.5 pt-3 min-[900px]:flex min-[900px]:pt-0">
				{#each links as l (l.href)}
					<a
						href={l.href}
						aria-current={isActive(l.href) ? 'page' : undefined}
						onclick={() => (menuOpen = false)}
						class="flex min-h-11 items-center justify-between rounded-lg px-3.5 font-semibold no-underline {isActive(l.href) ? 'bg-green-2 !text-white' : '!text-on-green hover:!text-white'}"
					>
						{l.label}
						{#if l.href === '/admin' && data.pending}
							<span class="a-badge bg-peach text-peach-ink">{data.pending}<span class="sr-only"> venter på godkjenning</span></span>
						{/if}
					</a>
				{/each}
				<div class="mt-auto border-t border-green-2 px-1.5 pt-4 text-[14px] text-on-green">
					Innlogget som {data.admin.name}
					<span class="block">{data.admin.role === 'approver' ? 'Godkjenner' : 'Redaktør'}</span>
					<a href="/" data-sveltekit-reload class="mt-2 inline-flex min-h-11 items-center !text-[#F2F0E8]">Se nettsiden</a>
					<form method="POST" action="/admin/logg-ut">
						<button class="min-h-11 cursor-pointer text-[#F2F0E8] underline">Logg ut</button>
					</form>
				</div>
			</div>
		</nav>
		<div class="flex min-w-0 flex-1 flex-col">
			{@render children()}
		</div>
	</div>
{/if}
