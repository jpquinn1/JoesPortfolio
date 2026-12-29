/**
 * Pixel characters, drawn as text. One character is one pixel.
 *
 *   .  empty          k  ink            m  mid gray      s  light gray
 *   w  white          g  green          l  light green   o  orange
 *   h  hair           f  skin           e  eye (dark)    v  eye (on dark)
 *
 * Eyes are kept apart from the body so they can blink.
 */
export const sprites = {
	joe: `
...h.hh.h..
..hhhhhhhh.
.hhhhhhhhh.
.hhhffffhh.
.hhffffffh.
..ffeffef..
..ffeffef..
..fffffff..
...fffff...
..kkkkkkk..
.kkkkkkskk.
.kkkkkkkkk.
.kkkkkkkkk.
.fkkkkkkkf.
..kkkkkkk..
..kkk.kkk..
..ff...ff..
..ss...ss..`,

	skier: `
..............kkkk......
.............kkkkkk.....
.............klllllw....
.............kfffff.....
............ooogkk......
..........oooooo........
........ooooogooo..kk...
.......ooooog..oookkk...
.....kkooggg.....mm.....
....mmkkkkkkk..mm.......
..mm....kkkkkmm.........
mm........kkk...........
.........mkk...........k
.......mm.kkkk.......kk.
.....mm...kkkk.....kk...
..kkkkkkkkkkkkkkkkk.....`,

	relay: `
..k.k.k.k.k.k.k..
.mmmmmmmmmmmmmmm.
.sssssssssssssss.
.sssssssssssssss.
.ssssesssssessss.
.ssssesssssessss.
.sssssssssssssss.
.sssssssssssssss.
.ssgsgsosssmmmss.
.sssssssssssssss.
.mmmmmmmmmmmmmmm.
...kk.......kk...
...kk.......kk...`,

	phone: `
.kkkkkkkkk.
.klllllllk.
.klllooolk.
.kllolllok.
.klollllok.
.klellellk.
.klellellk.
.klllllllk.
.klllllllk.
.kgggggggk.
.kgggggggk.
.kkkkkkkkk.
..kk...kk..
..kk...kk..`,

	laptop: `
..kkkkkkkkkkkkkk..
..kllllllllllllk..
..kllllllllllllk..
..klllellllelllk..
..klllellllelllk..
..kllllllllllllk..
..kggllllggggllk..
..kggggggggggggk..
..kggggggggggggk..
..kkkkkkkkkkkkkk..
.ssssssssssssssss.
ssssssssssssssssss
..kk..........kk..`,

	tablet: `
.kkkkkkkkkkkkkkkk.
.kssssssssssssssk.
.kssssssssssssssk.
.ksssessssssesssk.
.ksssessssssesssk.
.kssssssssssssssk.
.ksggsggsoosggssk.
.ksggsggsoosggssk.
.kssssssssssssssk.
.kkkkkkkkkkkkkkkk.
...kk........kk...
...kk........kk...`,

	dish: `
.ssssssssssssss.
.ssssssssssssss.
.sssessssssesss.
.sssessssssesss.
.ssssssssssssss.
.mmmmmmmmmmmmmm.
.......kk.......
.......kk.......
.......kk.......
.....mmkkmm.....
.......kk.......
.......kk.......
....sssssssss...
....sssssssss...
.....k.....k....`,

	printer: `
kkkkkkkkkkkkkkkk
kkkkkkkkkkkkkkkk
k......mm......k
k......mm......k
k.....mmmm.....k
k......oo......k
k..............k
k....gggggg....k
k....geggeg....k
k....geggeg....k
k....gggggg....k
kssssssssssssssk
kkkkkkkkkkkkkkkk
kkkkkkkkkkkkkkkk
.kk..........kk.`,

	lens: `
.....kkkkkk.......
...kkllllllkk.....
..kllllllllllk....
..kllellllellk....
.klllellllelllk...
.kllllllllllllk...
.kllollllollllk...
.klololololooll...
.kllllollollllk...
..kllllllllllk....
..kllllllllllk....
...kkllllllkkk....
.....kkkkkkkkkk...
............kkkk..
.............kkkk.
..............kk..`,

	chip: `
..m..m..m..m..m..
..m..m..m..m..m..
.kkkkkkkkkkkkkkk.
.kkkkkkkkkkkkkkk.
.kkkkvkkkkkvkkkk.
.kkkkvkkkkkvkkkk.
.kkkkkkkkkkkkkkk.
.kkkkkkkkkkkkook.
.kkkkkkkkkkkkook.
.kkkkkkkkkkkkkkk.
..m..m..m..m..m..
..m..m..m..m..m..`,

	pi: `
.gkgkgkgkgkgkggg..
.ggggggggggggggg..
.ggggggggggggssss.
.gggegggggegggsss.
.gggegggggeggssss.
.ggggggggggggggg..
.ggmmmmggggggssss.
.ggmmmmggkkgggsss.
.ggmmmmggkkggssss.
.ggggggggggggggg..
...kk.......kk....
...kk.......kk....`,

	board: `
.kkkksssskkkkssss.
.kkkksssskkkkssss.
.kkkksssskkkkssss.
.kkkksssskkkkssss.
.sssskkkksssskkkk.
.sseskkkksseskkkk.
.sseskkkksseskkkk.
.sssskkkksssskkkk.
.kkkksssskkkkssss.
.kkkksssskkkkssss.
.kkkksssskkkkssss.
.kkkksssskkkkssss.
...kk........kk...
...kk........kk...`,

	bell: `
.......kk.......
......kkkk......
....kkkkkkkk....
...kkkkkkkkkk...
...kkvkkkkvkk...
...kkvkkkkvkk...
...kkkkkkkkkk...
...kkkkkkkkkk...
..kkkkkkkkkkkk..
.kkkkkkkkkkkkkk.
.kkkkkkkkkkkkkk.
......oooo......
.......oo.......`,

	toolbox: `
.....kkkkkk.....
.....k....k.....
.....k....k.....
.gggggggggggggg.
.gggggggggggggg.
.kkkkkksskkkkkk.
.gggggggggggggg.
.gggeggggggeggg.
.gggeggggggeggg.
.gggggggggggggg.
.gggggggggggggg.
..kk........kk..`,

	flag: `
.......koo......
.......koooo....
.......koooooo..
.......koooo....
.......koo......
.......k........
.......k........
.......k........
....ggggggggg...
..ggggggggggggg.
.ggggegggggegggg
.ggggegggggegggg
gggggggggggggggg`,

	tv: `
...k........k...
....k......k....
.....k....k.....
......kkkk......
.kkkkkkkkkkkkkk.
.kllllllllllkkk.
.kllellllellksk.
.kllellllellkkk.
.kllllllllllksk.
.kllolllolllkkk.
.klololololokkk.
.kllllllllllkkk.
.kkkkkkkkkkkkkk.
..kk........kk..`,

	folder: `
.mmmmmm.........
.mmmmmmmm.......
.mmmmmmmmmmmmmm.
.ssssssssssssss.
.ssssssssssssss.
.sssessssssesss.
.sssessssssesss.
.ssssssssssssss.
.sssssssssssgss.
.sssssssgssgsss.
.ssssssssggssss.
.ssssssssssssss.
..kk........kk..`,

	clock: `
..kkk......kkk..
.kkkk.kkkk.kkkk.
.kk.kksssskk.kk.
...kssssssssk...
..kssssssssssk..
..ksssessesssk..
..ksssessesssk..
..kssssssssssk..
..kssssoossssk..
...kssssoossk...
....kksssskk....
......kkkk......
....kk....kk....`,

	cairn: `
.......sss......
......sssss.....
.....mmmmmmm....
.....mmmmmmm....
...ssssssssss...
..ssssssssssss..
..sssesssesssss.
..sssesssesssss.
..ssssssssssss..
.mmmmmmmmmmmmm..
.mmmmmmmmmmmmmm.
.mmmmmmmmmmmmmm.`,

	ball: `
.....ssssss.....
...ssssssssss...
..sssmsssmssss..
..ssssssssssss..
.ssssesssssesss.
.ssssesssssesss.
.ssssssssssssss.
.ssmsssmsssmsss.
..ssssssssssss..
..sssssmssssss..
g..ssssssssss..g
g.g..ssssss..g.g
gggggggggggggggg`,

	clapper: `
.kksskksskksskk.
.ksskksskksskkk.
.kkkkkkkkkkkkkk.
.kkkkkkkkkkkkkk.
.kkkvkkkkkkvkkk.
.kkkvkkkkkkvkkk.
.kkkkkkkkkkkkkk.
.kkkkkkkkkkkkkk.
.kkkkkkkkkkookk.
.kkkkkkkkkkookk.
.kkkkkkkkkkkkkk.
..kk........kk..`,

	arrow: `
.....oooooo.....
.....oooooo.....
.....oeooeo.....
.....oeooeo.....
.....oooooo.....
.....oooooo.....
..oooooooooooo..
...oooooooooo...
....oooooooo....
.....oooooo.....
......oooo......
.......oo.......`,

	station: `
.....kkkkkk.....
....kkkkkkkk....
....kvkkkvkkmm..
....kvkkkvkkmm..
....kkkkkkkk....
.....ssssss.....
.....kkkkkk.....
....kk.kk.kk....
....k..kk..k....
...kk..kk..kk...
...k...kk...k...
..kk...kk...kk..
..k....kk....k..`,

	plot: `
.kkkkkkkkkkkkkkkk.
.kssssssssssssssk.
.kssssssssssssssk.
.ksssessssssesssk.
.ksssessssssesssk.
.kssssssssssssssk.
.kssssssssssoosgk.
.ksggssssggsoosgk.
.ksggsggsggsoosgk.
.ksggsggsggsoosgk.
.kkkkkkkkkkkkkkkk.
...kk........kk...`,

	cactus: `
.....ggg....
.....ggg....
.....ggg.gg.
.gg..ggg.gg.
.gg..ggg.gg.
.gg..ggg.gg.
.gg..ggggg..
.gggggggg...
..ggggg.....
.....ggg....
.....ggg....
.....ggg....
.....ggg....
.....ggg....`,

	radar: `
.kkkkkkkkk.
.koooooook.
.kkkkkkkkk.
.kkvkkkvkk.
.kkvkkkvkk.
.kkkkkkkkk.
.kkkkkkkkk.
...k...k...
..kk...kk..
..k.....k..`,

	pin: `
.koo...
.koooo.
.kooooo
.koooo.
.koo...
.k.....
.k.....
.k.....
.k.....
.k.....
.k.....
.k.....
.k.....`,

	cart: `
......ssssssssssss................
......ssssssssssss................
...........kk.....................
...........kk.....................
...........kk..kkkkkkkkkkkkkk.....
...........kk..kkkkkkkkkkkkkk.....
...........kk...k..........k......
...........kk...k...........k.....
...........kk...k...........k.....
...........kk...k............k....
...........kk...k............k....
...........kk...k............k....
...........kk...kk...........k....
......m.m.mkkm..kk...........k....
......m.m.mkkm..kkkkkk.......kk...
......mmmmmmmmggggggggg....gggggg.
......gggggggggggggggggggggggggggg
......gggggggggggggggggggggggggggg
.......ggkkkkggggggggggggkkkkgggg.
........kkkkkk..........kkkkkk....
........kksskk..........kksskk....
........kkkkkk..........kkkkkk....
.........kkkk............kkkk.....`,

	cartOld: `
.sss..............................
.ssssss...........................
..ssssssss........................
....sssssss.......................
......sssss....kkkkkkkkkkkkkk.....
......ss.......kkkkkkkkkkkkkk.....
.......ss.......k..........k......
.......ss.......k...........k.....
........ss......k...........k.....
........ss......k............k....
.........ss.....k............k....
.........ss.....k............k....
..........ss....kk...........k....
......m.m.ssmm..kk...........k....
......m.m.mssm..kkkkkk.......kk...
......mmmmmmmmggggggggg....gggggg.
......gggggggggggggggggggggggggggg
......gggggggggggggggggggggggggggg
.......ggkkkkggggggggggggkkkkgggg.
........kkkkkk..........kkkkkk....
........kksskk..........kksskk....
........kkkkkk..........kkkkkk....
.........kkkk............kkkk.....`,

	page: `
.kkkkkkkk...
.kwwwwwwkk..
.kwwwwwwkkk.
.kwwwwwwwwk.
.kwmmmmmwwk.
.kwwwwwwwwk.
.kwwewwewwk.
.kwwewwewwk.
.kwwwwwwwwk.
.kwmmmmmmwk.
.kwwwwwwwwk.
.kwmmmmwwwk.
.kkkkkkkkkk.
..kk....kk..`,

	book: `
.kkkkkkkkkkkk.
.kkggggggggggk
.kkggggggggggk
.kkgwwwwwwwwgk
.kkgwewwwwewgk
.kkgwewwwwewgk
.kkgwwwwwwwwgk
.kkggggggggggk
.kkggggggooggk
.kkggggggooggk
.kksssssssossk
.kkkkkkkkkkkk.
...kk....kk...`,

	card: `
kkkkkkkkkkkkk
kgggggggggggk
kwwwwwwwwwwwk
kwwwewwwewwwk
kwwwewwwewwwk
kwwwwwwwwwwwk
kwmmmmmmmwwwk
kkkkkkkkkkkkk
..kk.....kk..
..kk.....kk..`,

	clipboard: `
....kkkkk....
.mmmkkkkkmmm.
.mwwwwwwwwwm.
.mwwwwwwwwwm.
.mwwewwwewwm.
.mwwewwwewwm.
.mwwwwwwwwwm.
.mwwwwwwwgwm.
.mwwwwwwggwm.
.mwgwwwggwwm.
.mwggwggwwwm.
.mwwgggwwwwm.
.mwwwgwwwwwm.
.mmmmmmmmmmm.
..kk.....kk..`,

	parcel: `
.mmmmmooommmmm.
.mmmmmooommmmm.
.sssssooosssss.
.sssssooosssss.
.ssesssssssess.
.ssesssssssess.
.sssssssssssss.
.sssssssssssss.
.sssssssskkkss.
.sssssssssssss.
.mmmmmmmmmmmmm.
..kk.......kk..
..kk.......kk..`,
} as const;

export type SpriteName = keyof typeof sprites;

export interface Drawing {
	width: number;
	height: number;
	/** One path per color letter, built from horizontal runs. */
	paths: { ink: string; d: string }[];
	eyes: string;
	eyeInk: string;
}

export function draw(name: SpriteName): Drawing {
	const rows = sprites[name].split('\n').slice(1);
	const width = Math.max(...rows.map((row) => row.length));
	const inks = new Map<string, string>();
	rows.forEach((row, y) => {
		for (let x = 0; x < row.length; ) {
			const ink = row[x];
			let end = x + 1;
			while (end < row.length && row[end] === ink) end++;
			if (ink !== '.') inks.set(ink, `${inks.get(ink) ?? ''}M${x} ${y}h${end - x}v1h-${end - x}z`);
			x = end;
		}
	});
	const eyeInk = inks.has('v') ? 'v' : 'e';
	const eyes = inks.get(eyeInk) ?? '';
	inks.delete('e');
	inks.delete('v');
	return {
		width,
		height: rows.length,
		paths: [...inks].map(([ink, d]) => ({ ink, d })),
		eyes,
		eyeInk,
	};
}
