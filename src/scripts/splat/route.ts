import samples from './trail.json';

// A light running average takes the footsteps out of the camera path.
export const trail = samples.map((_, i) => {
	const near = samples.slice(Math.max(0, i - 2), i + 3);
	return [0, 1, 2].map((k) => near.reduce((sum, p) => sum + p[k], 0) / near.length);
});
export const last = trail.length - 1;

export function pointAt(at: number) {
	const t = Math.min(last, Math.max(0, at));
	const i = Math.min(last - 1, Math.floor(t));
	return trail[i].map((v, k) => v + (trail[i + 1][k] - v) * (t - i));
}

// Rotate the overhead view so the long section runs from left to right.
// These coordinates are local to the camera reconstruction, not GPS.
const angle = 127;
const cos = Math.cos((angle * Math.PI) / 180);
const sin = Math.sin((angle * Math.PI) / 180);
function rotate([x, y]: number[]) {
	return [x * cos + y * sin, x * sin - y * cos];
}
const rotated = trail.map(rotate);
const left = Math.min(...rotated.map(([x]) => x));
const top = Math.min(...rotated.map(([, y]) => y));
const scale = 180 / (Math.max(...rotated.map(([x]) => x)) - left);
function mapPoint([x, y]: number[]) {
	return [18 + (x - left) * scale, 18 + (y - top) * scale];
}
export const route = rotated.map(mapPoint);

export function markerAt(at: number, yaw: number) {
	const [x, y] = mapPoint(rotate(pointAt(at)));
	return `translate(${x} ${y}) rotate(${angle - yaw})`;
}

export function nearest(x: number, y: number) {
	let best = Infinity;
	let index = 0;
	for (const [i, [px, py]] of route.entries()) {
		const distance = (x - px) ** 2 + (y - py) ** 2;
		if (distance < best) {
			best = distance;
			index = i;
		}
	}
	return index;
}
