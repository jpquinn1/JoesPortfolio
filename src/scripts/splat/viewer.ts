import { pointAt, trail } from './route';

/**
 * A small WebGL2 viewer for one Gaussian splat scene.
 *
 * The camera can stand anywhere along the recorded trail and look in any
 * direction. Nearby ground is drawn from splats; everything past about 25 m is
 * an optional photo panorama. Frames are only drawn when something changes.
 */
export interface Stop {
	at: number;
	yaw: number;
	pitch: number;
}

export interface SplatOptions {
	canvas: HTMLCanvasElement;
	chunks: string[];
	sky: string;
	horizon: string;
	start: Stop;
	onProgress?: (bytes: number) => void;
	onReady?: () => void;
	onMove?: (stop: Stop, path: string) => void;
	onError?: (message: string) => void;
}

const RAD = Math.PI / 180;
const HORIZON = { top: 9, bottom: -25 };
const SKY = 62.5;

// Approximate ground under the camera. Every fifth sample is the median
// vertical gap to nearby splats below it, in the scene's local units.
const clearance = [
	.176, .176, .154, .168, .139, .149, .150, .155, .200, .204,
	.191, .202, .191, .172, .169, .183, .174, .168, .174, .184,
	.180, .179, .152, .165, .167, .183, .212, .240, .225,
];
const ground = trail.map(([x, y, z], i) => {
	const j = Math.floor(i / 5);
	const drop = clearance[j] + ((clearance[j + 1] ?? clearance[j]) - clearance[j]) * ((i % 5) / 5);
	return [x, y, z - drop];
});

// Use the same pinhole projection as the splats. The SVG uses a square
// coordinate system stretched to the canvas, independent of pixel density.
function projectPath(eye: number[], right: number[], up: number[], ahead: number[], slope: number, aspect: number) {
	let path = '';
	let move = true;
	for (const [x, y, z] of ground) {
		const dx = x - eye[0], dy = y - eye[1], dz = z - eye[2];
		const dot = (v: number[]) => dx * v[0] + dy * v[1] + dz * v[2];
		const depth = dot(ahead);
		// Omit points behind us and distant sections likely hidden by terrain.
		if (depth < 0.018 || dx * dx + dy * dy > 0.8) {
			move = true;
			continue;
		}
		const f = 500 / (depth * slope);
		path += `${move ? 'M' : 'L'}${(500 + dot(right) * f / aspect).toFixed(1)} ${(500 - dot(up) * f).toFixed(1)}`;
		move = false;
	}
	return path;
}

const backdropVertex = `#version 300 es
out vec2 at;
void main(){ vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); at=p*2.-1.; gl_Position=vec4(at,0,1); }`;

const backdropFragment = `#version 300 es
precision highp float;
uniform sampler2D sky, horizon; uniform vec3 right, up, ahead; uniform vec2 slope; uniform float lod;
in vec2 at; out vec4 color;
void main(){
	vec3 d=normalize(right*at.x*slope.x+up*at.y*slope.y+ahead);
	float u=.5-atan(d.y,d.x)*.15915494, e=degrees(asin(clamp(d.z,-1.,1.)));
	vec3 c=textureLod(sky,vec2(u,(${SKY.toFixed(1)}-e)/${(SKY * 2).toFixed(1)}),0.).rgb;
	c=mix(c,vec3(.247,.416,.706),smoothstep(50.,62.,e));
	float band=smoothstep(${HORIZON.bottom}.,${HORIZON.bottom + 3}.,e)*(1.-smoothstep(${HORIZON.top - 3}.,${HORIZON.top}.,e));
	if(band>0.) c=mix(c,textureLod(horizon,vec2(u,(${HORIZON.top}.-e)/${HORIZON.top - HORIZON.bottom}.),lod).rgb,band);
	color=vec4(c,1);
}`;

const splatVertex = `#version 300 es
precision highp float; precision highp int; precision highp usampler2D;
uniform usampler2D splats; uniform vec3 eye, right, up, ahead; uniform vec2 size; uniform float focal;
in uint id;
out vec4 tint; out vec2 at;
void main(){
	ivec2 t=ivec2(int(id&1023u)*2,int(id>>10));
	uvec4 a=texelFetch(splats,t,0), b=texelFetch(splats,t+ivec2(1,0),0);
	vec3 d=uintBitsToFloat(a.xyz)-eye;
	vec3 c=vec3(dot(d,right),dot(d,up),dot(d,ahead));
	gl_Position=vec4(0,0,2,1);
	if(c.z<.018) return;
	vec2 s0=unpackHalf2x16(b.x)*.001, s1=unpackHalf2x16(b.y)*.001, s2=unpackHalf2x16(b.z)*.001;
	mat3 S=mat3(s0.x,s0.y,s1.x, s0.y,s1.y,s2.x, s1.x,s2.x,s2.y);
	float q=focal/c.z;
	vec3 jx=(right-ahead*c.x/c.z)*q, jy=(up-ahead*c.y/c.z)*q, Sx=S*jx;
	float A=dot(jx,Sx)+.3, B=dot(jy,Sx), C=dot(jy,S*jy)+.3;
	float mean=.5*(A+C), spread=length(vec2(.5*(A-C),B));
	float l1=mean+spread, l2=max(mean-spread,.1);
	vec2 axis=abs(B)<1e-5?(A>=C?vec2(1,0):vec2(0,1)):normalize(vec2(B,l1-A));
	at=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;
	at*=2.83;
	vec2 p=c.xy*q+at.x*min(sqrt(l1),900.)*axis+at.y*min(sqrt(l2),900.)*vec2(-axis.y,axis.x);
	float far=length(d);
	tint=vec4(uvec4(a.w,a.w>>8,a.w>>16,a.w>>24)&255u)/255.;
	tint.a*=1.-smoothstep(-.63,-.39,d.z/far)*smoothstep(1.45,2.6,far);
	gl_Position=vec4(p/(size*.5),0,1);
}`;

const splatFragment = `#version 300 es
precision mediump float;
in vec4 tint; in vec2 at; out vec4 color;
void main(){ float r=dot(at,at); if(r>8.) discard; float a=tint.a*exp(-.5*r); color=vec4(tint.rgb*a,a); }`;

function program(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
	const p = gl.createProgram()!;
	for (const [type, source] of [
		[gl.VERTEX_SHADER, vertex],
		[gl.FRAGMENT_SHADER, fragment],
	] as const) {
		const shader = gl.createShader(type)!;
		gl.shaderSource(shader, source);
		gl.compileShader(shader);
		gl.attachShader(p, shader);
	}
	gl.linkProgram(p);
	if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) {
		const logs = gl.getAttachedShaders(p)!.map((shader) => gl.getShaderInfoLog(shader));
		throw new Error([...logs, gl.getProgramInfoLog(p)].filter(Boolean).join('\n'));
	}
	const uniforms: Record<string, WebGLUniformLocation | null> = {};
	const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
	for (let i = 0; i < count; i++) {
		const { name } = gl.getActiveUniform(p, i)!;
		uniforms[name] = gl.getUniformLocation(p, name);
	}
	return { p, u: uniforms };
}

export class SplatViewer {
	readonly stop: Stop;
	fov: number;
	private gl: WebGL2RenderingContext;
	private worker: Worker;
	private backdrop: ReturnType<typeof program>;
	private splats: ReturnType<typeof program>;
	private ids: WebGLBuffer;
	private vao: WebGLVertexArrayObject;
	private bare: WebGLVertexArrayObject;
	private data: WebGLTexture | null = null;
	private pictures: WebGLTexture[] = [];
	private showBackground = true;
	private horizonWidth = 8192;
	private count = 0;
	private sorting = false;
	private stale = false;
	private frame = 0;
	private flight = 0;
	private quality = 1;
	private slow = 0;
	private lastFrame = 0;
	private settle = 0;
	private observer: ResizeObserver;
	private ready = false;

	constructor(private options: SplatOptions) {
		this.fov = this.defaultFov();
		const gl = options.canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
		if (!gl) throw new Error('This browser cannot show the 3D view (WebGL2 is off).');
		this.gl = gl;
		gl.clearColor(21 / 255, 27 / 255, 33 / 255, 1); // #151b21, the site's dark paper
		this.stop = { ...options.start };
		this.backdrop = program(gl, backdropVertex, backdropFragment);
		this.splats = program(gl, splatVertex, splatFragment);
		this.bare = gl.createVertexArray()!;
		this.vao = gl.createVertexArray()!;
		this.ids = gl.createBuffer()!;
		gl.bindVertexArray(this.vao);
		gl.bindBuffer(gl.ARRAY_BUFFER, this.ids);
		const slot = gl.getAttribLocation(this.splats.p, 'id');
		gl.enableVertexAttribArray(slot);
		gl.vertexAttribIPointer(slot, 1, gl.UNSIGNED_INT, 0, 0);
		gl.vertexAttribDivisor(slot, 1);

		this.worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
		this.worker.onmessage = (event) => this.receive(event.data);
		this.worker.onerror = () => options.onError?.('The 3D view could not start.');
		this.observer = new ResizeObserver(() => this.redraw());
		this.observer.observe(options.canvas);
		options.canvas.addEventListener('webglcontextlost', (event) => {
			event.preventDefault();
			options.onError?.('The browser stopped the 3D view. Reload the page to start it again.');
		});
		this.load().catch((error) => options.onError?.(error.message));
	}

	private async load() {
		const picture = async (url: string, limit: number) => {
			const response = await fetch(url);
			if (!response.ok) throw new Error(`Could not load the horizon (${response.status})`);
			const blob = await response.blob();
			this.options.onProgress?.(blob.size);
			const image = await createImageBitmap(blob);
			if (image.width <= limit) return image;
			const small = await createImageBitmap(image, {
				resizeWidth: limit,
				resizeHeight: Math.round((image.height * limit) / image.width),
				resizeQuality: 'high',
			});
			image.close();
			return small;
		};
		const limit = this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE) as number;
		this.worker.postMessage({ type: 'load', urls: this.options.chunks });
		const images = await Promise.all([picture(this.options.sky, limit), picture(this.options.horizon, limit)]);
		const { gl } = this;
		this.horizonWidth = images[1].width;
		this.pictures = images.map((image) => {
			const texture = gl.createTexture()!;
			gl.bindTexture(gl.TEXTURE_2D, texture);
			gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
			gl.generateMipmap(gl.TEXTURE_2D);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
			image.close();
			return texture;
		});
		this.redraw();
	}

	private receive(message: any) {
		const { gl } = this;
		if (message.type === 'bytes') this.options.onProgress?.(message.bytes);
		else if (message.type === 'error') this.options.onError?.(message.message);
		else if (message.type === 'chunk') {
			if (!this.data) {
				this.data = gl.createTexture()!;
				gl.bindTexture(gl.TEXTURE_2D, this.data);
				gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32UI, 2048, 512);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
			}
			gl.bindTexture(gl.TEXTURE_2D, this.data);
			gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, message.row, 2048, message.rows, gl.RGBA_INTEGER, gl.UNSIGNED_INT, message.texels);
			this.sort();
		} else if (message.type === 'order') {
			gl.bindBuffer(gl.ARRAY_BUFFER, this.ids);
			gl.bufferData(gl.ARRAY_BUFFER, message.order, gl.DYNAMIC_DRAW);
			this.count = message.order.length;
			this.sorting = false;
			if (this.stale) this.sort();
			this.redraw(false);
		}
	}

	// Give the bends in the trail some breathing room on tall phone screens.
	private defaultFov() {
		const { clientWidth, clientHeight } = this.options.canvas;
		return clientWidth < clientHeight ? 62 : 52;
	}

	/** Where the camera stands and which way it faces. */
	private camera() {
		const eye = pointAt(this.stop.at);
		const [y, p] = [this.stop.yaw * RAD, this.stop.pitch * RAD];
		return {
			eye,
			right: [Math.sin(y), -Math.cos(y), 0],
			up: [-Math.cos(y) * Math.sin(p), -Math.sin(y) * Math.sin(p), Math.cos(p)],
			ahead: [Math.cos(y) * Math.cos(p), Math.sin(y) * Math.cos(p), Math.sin(p)],
		};
	}

	private sort() {
		if (this.sorting) {
			this.stale = true;
			return;
		}
		this.stale = false;
		this.sorting = true;
		const { eye, ahead } = this.camera();
		const { clientWidth: w, clientHeight: h } = this.options.canvas;
		const slope = Math.tan((this.fov * RAD) / 2);
		const corner = Math.atan(slope * Math.hypot(1, w / Math.max(1, h)));
		// Keep a margin so quick turns do not show empty edges.
		const cone = Math.cos(Math.min(1.5, corner + 14 * RAD));
		this.worker.postMessage({ type: 'view', view: [...eye, ...ahead, cone] });
	}

	/** Ask for a new frame, and a new sort when the camera moved. */
	redraw(moved = true) {
		if (moved && this.count) this.sort();
		this.frame ||= requestAnimationFrame((now) => this.draw(now));
	}

	private draw(now: number) {
		this.frame = 0;
		const { gl, options } = this;
		const { canvas } = options;
		if (this.showBackground && this.pictures.length < 2) return;

		// If frames come slowly while moving, draw fewer pixels until it settles.
		const gap = now - this.lastFrame;
		this.lastFrame = now;
		if (gap < 120) {
			this.slow = this.slow * 0.8 + gap * 0.2;
			if (this.slow > 26 && this.quality > 0.5) {
				this.quality = Math.max(0.5, this.quality * 0.85);
				this.slow = 16;
			}
		}
		clearTimeout(this.settle);
		if (this.quality < 1) {
			const saved = this.quality;
			this.settle = window.setTimeout(() => {
				this.quality = 1;
				this.redraw(false);
				requestAnimationFrame(() => (this.quality = saved));
			}, 180);
		}

		const density = Math.min(window.devicePixelRatio || 1, 2) * this.quality;
		const w = Math.max(1, Math.round(canvas.clientWidth * density));
		const h = Math.max(1, Math.round(canvas.clientHeight * density));
		if (canvas.width !== w || canvas.height !== h) {
			canvas.width = w;
			canvas.height = h;
		}
		gl.viewport(0, 0, w, h);
		const { eye, right, up, ahead } = this.camera();
		const slope = Math.tan((this.fov * RAD) / 2);

		if (this.showBackground) {
			gl.disable(gl.BLEND);
			gl.useProgram(this.backdrop.p);
			gl.bindVertexArray(this.bare);
			this.pictures.forEach((texture, i) => {
				gl.activeTexture(gl.TEXTURE0 + i);
				gl.bindTexture(gl.TEXTURE_2D, texture);
			});
			const b = this.backdrop.u;
			gl.uniform1i(b.sky, 0);
			gl.uniform1i(b.horizon, 1);
			gl.uniform3fv(b.right, right);
			gl.uniform3fv(b.up, up);
			gl.uniform3fv(b.ahead, ahead);
			gl.uniform2f(b.slope, (slope * w) / h, slope);
			gl.uniform1f(b.lod, Math.max(0, Math.log2((this.horizonWidth / 360) / (h / this.fov))));
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		} else {
			gl.clear(gl.COLOR_BUFFER_BIT);
		}

		if (!this.count || !this.data) return;
		gl.enable(gl.BLEND);
		gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
		gl.useProgram(this.splats.p);
		gl.bindVertexArray(this.vao);
		gl.activeTexture(gl.TEXTURE0);
		gl.bindTexture(gl.TEXTURE_2D, this.data);
		const s = this.splats.u;
		gl.uniform1i(s.splats, 0);
		gl.uniform3fv(s.eye, eye);
		gl.uniform3fv(s.right, right);
		gl.uniform3fv(s.up, up);
		gl.uniform3fv(s.ahead, ahead);
		gl.uniform2f(s.size, w, h);
		gl.uniform1f(s.focal, h / 2 / slope);
		gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.count);
		options.onMove?.(this.stop, projectPath(eye, right, up, ahead, slope, w / h));
		if (!this.ready) {
			this.ready = true;
			options.onReady?.();
		}
	}

	setBackground(show: boolean) {
		if (show === this.showBackground) return;
		this.showBackground = show;
		this.redraw(false);
	}

	look(yaw: number, pitch: number) {
		this.cancelFlight();
		this.stop.yaw = (((this.stop.yaw + yaw) % 360) + 540) % 360 - 180;
		this.stop.pitch = Math.min(70, Math.max(-75, this.stop.pitch + pitch));
		this.redraw();
	}

	zoom(factor: number) {
		this.cancelFlight();
		this.fov = Math.min(70, Math.max(22, this.fov * factor));
		this.redraw();
	}

	walkTo(at: number) {
		this.cancelFlight();
		this.stop.at = at;
		this.redraw();
	}

	/** Ease to a named view, or jump there when motion is reduced. */
	goTo(target: Stop, duration: number) {
		this.cancelFlight();
		// A guided walk supplies its own interpolated pose for each frame.
		if (!duration) {
			Object.assign(this.stop, target);
			this.fov = this.defaultFov();
			this.redraw();
			return;
		}
		const from = { ...this.stop };
		const fov = this.fov;
		const targetFov = this.defaultFov();
		const turn = ((((target.yaw - from.yaw) % 360) + 540) % 360) - 180;
		const begin = performance.now();
		const step = (now: number) => {
			const t = Math.min(1, (now - begin) / duration);
			const e = t * t * (3 - 2 * t);
			this.stop.at = from.at + (target.at - from.at) * e;
			this.stop.yaw = from.yaw + turn * e;
			this.stop.pitch = from.pitch + (target.pitch - from.pitch) * e;
			this.fov = fov + (targetFov - fov) * e;
			this.redraw();
			this.flight = t < 1 ? requestAnimationFrame(step) : 0;
		};
		step(begin);
	}

	private cancelFlight() {
		cancelAnimationFrame(this.flight);
		this.flight = 0;
	}

	destroy() {
		this.cancelFlight();
		cancelAnimationFrame(this.frame);
		clearTimeout(this.settle);
		this.observer.disconnect();
		this.worker.terminate();
		this.gl.getExtension('WEBGL_lose_context')?.loseContext();
	}
}
