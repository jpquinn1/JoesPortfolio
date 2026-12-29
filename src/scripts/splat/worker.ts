/// <reference lib="webworker" />

/**
 * Unpacks the splat chunks and keeps them sorted back to front.
 *
 * Chunk layout, after gunzip. Each plane holds one byte for every splat:
 *   header  "SPL1", count (u32), log range (f32), log gain (f32)
 *   planes  x hi, x lo, y hi, y lo, z hi, z lo   16-bit log positions
 *           sx, sy, sz                           8-bit log scales
 *           qa, qb, qc, largest                  smallest-three quaternion
 *           r, g, b, a
 */
const ctx = self as unknown as DedicatedWorkerGlobalScope;

const WIDTH = 2048; // texels per row, two texels per splat
const NEAR = 0.018; // about 19 cm in front of the lens
let positions = new Float32Array(0);
let total = 0;
let view: number[] | null = null;

const f32 = new Float32Array(1);
const u32 = new Uint32Array(f32.buffer);
function half(value: number): number {
	f32[0] = value;
	const bits = u32[0];
	const sign = (bits >>> 16) & 0x8000;
	const exponent = ((bits >>> 23) & 255) - 112;
	const mantissa = bits & 0x7fffff;
	if (exponent <= 0) return exponent < -10 ? sign : sign | ((mantissa | 0x800000) >> (14 - exponent));
	if (exponent >= 31) return sign | 0x7bff;
	return sign | (exponent << 10) | (mantissa >> 13);
}

async function fetchChunk(url: string, onBytes: (n: number) => void): Promise<ArrayBuffer> {
	const response = await fetch(url);
	if (!response.ok || !response.body) throw new Error(`Could not load ${url} (${response.status})`);
	const reader = response.body.getReader();
	const parts: BlobPart[] = [];
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		parts.push(value);
		onBytes(value.byteLength);
	}
	const blob = new Blob(parts);
	// A server may already have undone the gzip step, so look before unpacking.
	const magic = new Uint8Array(await blob.slice(0, 2).arrayBuffer());
	if (magic[0] !== 0x1f || magic[1] !== 0x8b) return blob.arrayBuffer();
	return new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

function unpack(buffer: ArrayBuffer) {
	const head = new DataView(buffer);
	if (head.getUint32(0, false) !== 0x53504c31) throw new Error('Unexpected splat file');
	const n = head.getUint32(4, true);
	const range = head.getFloat32(8, true);
	const gain = head.getFloat32(12, true);
	const bytes = new Uint8Array(buffer, 16);
	const plane = (i: number) => bytes.subarray(i * n, (i + 1) * n);
	const p = Array.from({ length: 17 }, (_, i) => plane(i));

	const position = new Float32Array(n * 3);
	const rows = Math.ceil((n * 2) / WIDTH);
	const texels = new Uint32Array(WIDTH * rows * 4);
	const floats = new Float32Array(texels.buffer);
	const q = [0, 0, 0, 0];

	for (let i = 0; i < n; i++) {
		for (let axis = 0; axis < 3; axis++) {
			const t = ((p[axis * 2][i] * 256 + p[axis * 2 + 1][i]) / 65535) * 2 - 1;
			position[i * 3 + axis] = (Math.sign(t) * Math.expm1(Math.abs(t) * range)) / gain;
		}
		const a = ((p[9][i] / 255) * 2 - 1) * Math.SQRT1_2;
		const b = ((p[10][i] / 255) * 2 - 1) * Math.SQRT1_2;
		const c = ((p[11][i] / 255) * 2 - 1) * Math.SQRT1_2;
		const d = Math.sqrt(Math.max(0, 1 - a * a - b * b - c * c));
		const largest = p[12][i];
		q[largest] = d;
		let k = 0;
		for (let j = 0; j < 4; j++) if (j !== largest) q[j] = [a, b, c][k++];
		const [w, x, y, z] = q;
		// Columns of the rotation, each scaled by its axis length.
		const s = [6, 7, 8].map((j) => Math.exp((p[j][i] / 255) * 12 - 10));
		const m = [
			(1 - 2 * (y * y + z * z)) * s[0], 2 * (x * y - w * z) * s[1], 2 * (x * z + w * y) * s[2],
			2 * (x * y + w * z) * s[0], (1 - 2 * (x * x + z * z)) * s[1], 2 * (y * z - w * x) * s[2],
			2 * (x * z - w * y) * s[0], 2 * (y * z + w * x) * s[1], (1 - 2 * (x * x + y * y)) * s[2],
		];
		const dot = (r: number, t: number) =>
			half(1000 * (m[r * 3] * m[t * 3] + m[r * 3 + 1] * m[t * 3 + 1] + m[r * 3 + 2] * m[t * 3 + 2]));
		const o = i * 8;
		floats[o] = position[i * 3];
		floats[o + 1] = position[i * 3 + 1];
		floats[o + 2] = position[i * 3 + 2];
		texels[o + 3] = p[13][i] | (p[14][i] << 8) | (p[15][i] << 16) | (p[16][i] << 24);
		texels[o + 4] = dot(0, 0) | (dot(0, 1) << 16);
		texels[o + 5] = dot(0, 2) | (dot(1, 1) << 16);
		texels[o + 6] = dot(1, 2) | (dot(2, 2) << 16);
	}
	return { n, rows, texels, position };
}

/** Counting sort on distance along the view direction, skipping what is out of view. */
function sort() {
	if (!view || !total) return;
	const [ex, ey, ez, fx, fy, fz, cone] = view;
	view = null;
	const keep = new Uint32Array(total);
	const depth = new Float32Array(total);
	let count = 0;
	let near = Infinity;
	let far = 0;
	for (let i = 0, j = 0; i < total; i++, j += 3) {
		const x = positions[j] - ex;
		const y = positions[j + 1] - ey;
		const z = positions[j + 2] - ez;
		const d = x * fx + y * fy + z * fz;
		if (!(d > NEAR)) continue; // also drops the NaN padding between chunks
		const length = Math.sqrt(x * x + y * y + z * z);
		if (length > 0.12 && d < length * cone) continue;
		const key = Math.log(d);
		keep[count] = i;
		depth[count++] = key;
		if (key < near) near = key;
		if (key > far || count === 1) far = key;
	}
	const buckets = 32768;
	const starts = new Uint32Array(buckets + 1);
	const keys = new Uint16Array(count);
	const scale = (buckets - 1) / Math.max(1e-6, far - near);
	for (let i = 0; i < count; i++) {
		const key = buckets - 1 - Math.floor((depth[i] - near) * scale);
		keys[i] = key;
		starts[key + 1]++;
	}
	for (let i = 0; i < buckets; i++) starts[i + 1] += starts[i];
	const order = new Uint32Array(count);
	for (let i = 0; i < count; i++) order[starts[keys[i]]++] = keep[i];
	ctx.postMessage({ type: 'order', order }, [order.buffer]);
}

ctx.onmessage = async ({ data }) => {
	if (data.type === 'view') {
		view = data.view;
		sort();
		return;
	}
	try {
		for (const url of data.urls as string[]) {
			const buffer = await fetchChunk(url, (bytes) => ctx.postMessage({ type: 'bytes', bytes }));
			const { n, rows, texels, position } = unpack(buffer);
			// Each chunk starts on a fresh texture row.
			const base = (Math.ceil((total * 2) / WIDTH) * WIDTH) / 2;
			const merged = new Float32Array((base + n) * 3).fill(NaN);
			merged.set(positions);
			merged.set(position, base * 3);
			positions = merged;
			total = base + n;
			ctx.postMessage({ type: 'chunk', row: (base * 2) / WIDTH, rows, texels, count: n }, [texels.buffer]);
		}
		ctx.postMessage({ type: 'done' });
	} catch (error) {
		ctx.postMessage({ type: 'error', message: error instanceof Error ? error.message : String(error) });
	}
};
