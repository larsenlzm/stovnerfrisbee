import { courses, events, closedCourse } from '$lib/data/content';
import { osloToday } from '$lib/events/live';
import type { RequestHandler } from './$types';

// Oppsummering av nettsiden for AI-assistenter (llmstxt.org).
// Banestatus og arrangementer hentes fra samme data som nettsiden, så filen holder seg oppdatert.

const SITE = 'https://www.stovnerfrisbee.no';

function courseStatus(today: string) {
	const closed = closedCourse(today);
	return courses
		.map((c) => {
			const isClosed = closed?.name === c.name;
			const status = isClosed && 'closed' in c && c.closed ? `Vinterstengt. ${c.closed.text}` : 'Åpen og gratis for alle.';
			return `- ${c.name}: ${c.holes} hull, par ${c.par}, ${c.distanceM} m, vanskelighetsgrad «${c.difficulty}», rundt ${Math.round(c.roundTimeMin / 60)} timer per runde. Status: ${status} Veibeskrivelse: ${c.directions.join(' ')} UDisc: ${c.udiscLink}`;
		})
		.join('\n');
}

function upcomingEvents(today: string) {
	const upcoming = events.filter((e) => e.endDate && e.endDate >= today);
	if (upcoming.length === 0) return '- Ingen planlagte arrangementer akkurat nå. Se arrangementssiden for oppdateringer.';
	return upcoming
		.map((e) => `- ${e.title} (${e.date}${e.course ? `, ${e.course}` : ''}): ${e.description} ${e.link.startsWith('http') ? e.link : SITE + e.link}`)
		.join('\n');
}

export const GET: RequestHandler = () => {
	const today = osloToday();
	const body = `# Stovner Frisbeeklubb

> Discgolfklubb på Stovner i Oslo (Groruddalen), stiftet i 1985 og en av Norges eldste discidrettsklubber. Klubben driver discgolfbanene Stovner Discgolfpark og Forsheimer DiscgolfPark, som er gratis for alle (se status under), og arrangerer ukentlig golf, ligaer og turneringer for alle nivåer.

Oppdatert ${today}. Organisasjonsnummer 894 417 382. Medlem av Norges amerikanske idretters forbund (NAIF) og Norges idrettsforbund gjennom Oslo idrettskrets.

## Banene

${courseStatus(today)}

Hund, vogn og barnevogn er lov. Det er ikke toalett eller vann på banene. Stovner har en kort layout med ni av de korteste hullene for nybegynnere, og et treningsområde med driving range ved klubbhuset.

## Arrangementer

${upcomingEvents(today)}

## Medlemskap

- Seniormedlem: 500 kr per år. Juniormedlem: 100 kr. Støttemedlem: 100 kr.
- Senior og junior betaler i tillegg 105 kr i NAIF-kontingent.
- Innmelding skjer via Spond: https://club.spond.com/landing/signup/sfrisbeek
- Medlemmer får reisestøtte til turneringer, kan låne utstyr (blant annet TechDisc, telt og stoler), får rabatt hos wearediscgolf, kan være med på klubbtur og klubbmesterskap, og har stemmerett på årsmøtet i februar.
- Man trenger ikke være medlem for å spille på banene.

## Kontakt

- E-post: kontakt@stovnerfrisbee.no (styret: styret@stovnerfrisbee.no)
- Facebook: https://www.facebook.com/Stovnerfrisbeeklubb
- Instagram: https://www.instagram.com/stovnerfrisbee

## Sider

- [Ny til discgolf](${SITE}/ny-til-discgolf): Hva discgolf er, grunnregler, hvordan man kaster og hvordan man kommer i gang.
- [Banene](${SITE}/banene): Banestatus, hull, lengde, veibeskrivelse og fasiliteter.
- [Arrangementer](${SITE}/arrangementer): Turneringer, ligaer og ukentlig golf.
- [Bli medlem](${SITE}/bli-medlem): Priser og innmelding.
- [For medlemmer](${SITE}/for-medlemmer): Reisestøtte, utlån av utstyr og andre medlemsfordeler.
- [Om klubben](${SITE}/om-klubben): Historie, verdier og styret.
- [Kontakt](${SITE}/kontakt): Kontakt og sponsorsamarbeid.
- [Norges Cup #4](https://nc.stovnerfrisbee.no): Norges Cup på Stovner 6.–8. august 2027.
`;
	return new Response(body, {
		headers: {
			'content-type': 'text/plain; charset=utf-8',
			'cache-control': 'public, max-age=3600'
		}
	});
};
