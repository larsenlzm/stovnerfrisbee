<script lang="ts">
	import { socialLinks } from '$lib/data/content';
</script>

<!-- Fast mørkegrønn i begge modusene, så tekstfargene settes her og arves ikke -->
<footer data-track-section="footer" class="bg-green text-[#F2F0E8]">
	<div class="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr] lg:gap-12">
		<div>
			<p class="font-display text-[26px] leading-tight font-extrabold">Stovner Frisbeeklubb</p>
			<p class="mt-3 max-w-[30ch] text-on-green">Discgolf i Groruddalen siden 1985. Lave skuldre, alle skal med, og det skal være moro.</p>
		</div>

		<div>
			<h2 class="text-[15px] font-bold tracking-[0.04em] text-peach uppercase">Kontakt</h2>
			<ul class="mt-3 space-y-1.5 text-on-green">
				<li><a href="mailto:kontakt@stovnerfrisbee.no" class="font-bold text-[#F2F0E8] underline underline-offset-3 hover:decoration-2">kontakt@stovnerfrisbee.no</a></li>
				<li><a href="/kontakt" class="text-[#F2F0E8] underline underline-offset-3 hover:decoration-2">Kontakt og sponsorer</a></li>
				<li><a href="/for-medlemmer" class="text-[#F2F0E8] underline underline-offset-3 hover:decoration-2">For medlemmer</a></li>
				<li class="pt-1">Idas vei 35, 0981 Oslo</li>
				<li>Org.nr. 894 417 382</li>
			</ul>
		</div>

		<div>
			<h2 class="text-[15px] font-bold tracking-[0.04em] text-peach uppercase">Følg oss</h2>
			<ul class="mt-3 space-y-1.5">
				{#each socialLinks as link}
					<li>
						<a href={link.href} target="_blank" rel="noopener noreferrer" class="text-[#F2F0E8] underline underline-offset-3 hover:decoration-2">
							{link.name}<span class="sr-only"> (åpnes i ny fane)</span>
						</a>
					</li>
				{/each}
			</ul>
		</div>

		<div>
			<h2 class="text-[15px] font-bold tracking-[0.04em] text-peach uppercase">Støtt klubben</h2>
			<p class="mt-3 text-on-green">Velg oss som grasrotmottaker hos Norsk Tipping. 7 % av spillet ditt går til klubben, uten at det koster deg noe.</p>
			<a
				href="https://www.norsk-tipping.no/grasrotandelen/din-mottaker/894417382"
				target="_blank"
				rel="noopener noreferrer"
				data-track="footer-grasrot"
				class="btn btn-peach mt-4"
			>
				Bli grasrotgiver<span class="sr-only"> (åpnes i ny fane)</span>
			</a>
		</div>
	</div>
	<div class="wrap border-t border-green-2 py-5 text-[15px] text-on-green">
		© {new Date().getFullYear()} Stovner Frisbeeklubb
	</div>
</footer>
