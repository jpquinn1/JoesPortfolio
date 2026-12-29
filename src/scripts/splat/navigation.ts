import { last } from './route';
import type { SplatViewer, Stop } from './viewer';

// The tour follows the recorded camera positions. Look up the climb, turn
// past the solar panel, then pan across the valley and back to the ridge.
const tour: Stop[] = [
	{ at: 0, yaw: 102, pitch: 0 },
	{ at: 15, yaw: 108, pitch: -3 },
	{ at: 32, yaw: 128, pitch: -12 },
	{ at: 51, yaw: 145, pitch: -21 },
	{ at: 68, yaw: 144, pitch: -15 },
	{ at: 82, yaw: 156, pitch: -16 },
	{ at: 95, yaw: 121, pitch: -10 },
	{ at: 110, yaw: 77, pitch: -12 },
	{ at: last, yaw: 133, pitch: -13 },
];

function tourView(at: number): Stop {
	const i = tour.findIndex(point => point.at >= at);
	if (i === 0) return tour[0];
	const a = tour[i - 1], b = tour[i];
	const t = (at - a.at) / (b.at - a.at);
	const ease = t * t * (3 - 2 * t);
	return { at, yaw: a.yaw + (b.yaw - a.yaw) * ease, pitch: a.pitch + (b.pitch - a.pitch) * ease };
}

export function setupNavigation(panel: HTMLElement, viewer: SplatViewer) {
	const play = panel.querySelector<HTMLButtonElement>('.tour')!;
	const label = play.querySelector('span')!;
	const toggle = panel.querySelector<HTMLButtonElement>('.pad-toggle')!;
	const pad = panel.querySelector<HTMLElement>('.pad')!;
	const buttons = Array.from(pad.querySelectorAll('button'));
	const keys = new Map(buttons.map(b => [b.getAttribute('aria-keyshortcuts')!, b]));

	// Only the tour or the manual controls can drive the camera at a time.
	let frame = 0;
	let previous = 0;
	let playing = false;
	let position = 0;
	let pointer: number | null = null;
	let turn = 0, walk = 0;
	const held = new Set<string>();

	function resetPad() {
		pointer = null;
		held.clear();
		turn = walk = 0;
		for (const button of buttons) button.removeAttribute('data-held');
	}

	function stop(pause = false) {
		cancelAnimationFrame(frame);
		frame = 0;
		resetPad();
		playing = false;
		if (!pause) position = 0;
		play.removeAttribute('data-playing');
		label.textContent = position ? 'Resume' : 'Play tour';
	}

	function advance(seconds: number) {
		const at = Math.max(0, Math.min(last, viewer.stop.at + walk * seconds * 6));
		if (at !== viewer.stop.at) viewer.walkTo(at);
		if (turn) viewer.look(turn * seconds * 70, 0);
	}

	function tick(now: number) {
		// Limit the jump when the device takes longer than usual to draw a frame.
		const dt = Math.max(0, Math.min(0.1, (now - previous) / 1000));
		previous = now;
		if (playing) {
			position = Math.min(last, position + dt * 5);
			viewer.goTo(tourView(position), 0);
			if (position === last) {
				stop();
				label.textContent = 'Replay';
				return;
			}
		} else {
			advance(dt);
		}
		frame = requestAnimationFrame(tick);
	}

	play.addEventListener('click', () => {
		if (playing) return stop(true);
		stop(true);
		playing = true;
		play.setAttribute('data-playing', '');
		label.textContent = 'Pause';
		previous = performance.now();
		tick(previous);
	});

	function steer(directions: Set<string>) {
		turn = Number(directions.has('left')) - Number(directions.has('right'));
		walk = Number(directions.has('up')) - Number(directions.has('down'));
		for (const button of buttons) button.toggleAttribute('data-held', directions.has(button.dataset.direction!));
		if (!turn && !walk) {
			cancelAnimationFrame(frame);
			frame = 0;
		} else if (!frame) {
			// Even a tap shorter than a frame should take one small step.
			advance(0.12);
			previous = performance.now();
			frame = requestAnimationFrame(tick);
		}
	}

	function drag(event: PointerEvent) {
		const rect = pad.getBoundingClientRect();
		const x = (event.clientX - rect.left) / rect.width - 0.5;
		const y = (event.clientY - rect.top) / rect.height - 0.5;
		const directions = new Set<string>();
		if (Math.abs(x) > 0.14) directions.add(x < 0 ? 'left' : 'right');
		if (Math.abs(y) > 0.14) directions.add(y < 0 ? 'up' : 'down');
		steer(directions);
	}

	pad.addEventListener('pointerdown', event => {
		if (pointer !== null || event.button !== 0) return;
		stop();
		pointer = event.pointerId;
		pad.setPointerCapture(pointer);
		const direction = (event.target as Element).closest('button')?.dataset.direction;
		if (direction) steer(new Set([direction]));
		else drag(event);
	});
	pad.addEventListener('pointermove', event => {
		if (event.pointerId === pointer) drag(event);
	});
	for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
		pad.addEventListener(type, event => {
			if (event.pointerId === pointer) stop();
		});
	}
	pad.addEventListener('contextmenu', event => event.preventDefault());
	for (const button of buttons) {
		// Keyboard or assistive activation without a pointer.
		button.addEventListener('click', event => {
			if (event.detail) return;
			stop();
			steer(new Set([button.dataset.direction!]));
			stop();
		});
	}
	toggle.addEventListener('click', () => {
		if (pointer !== null) stop();
		pad.hidden = !pad.hidden;
		toggle.setAttribute('aria-pressed', String(!pad.hidden));
		toggle.title = pad.hidden ? 'Show movement pad' : 'Hide movement pad';
	});

	panel.addEventListener('keydown', event => {
		const direction = keys.get(event.key.toUpperCase())?.dataset.direction;
		if (!direction || event.altKey || event.ctrlKey || event.metaKey) return;
		event.preventDefault();
		if (event.repeat) return;
		if (!held.size) stop();
		held.add(direction);
		steer(held);
	});
	panel.addEventListener('keyup', event => {
		const direction = keys.get(event.key.toUpperCase())?.dataset.direction;
		if (direction && held.delete(direction)) steer(held);
	});
	panel.addEventListener('focusout', event => {
		if (held.size && !panel.contains(event.relatedTarget as Node | null)) stop();
	});
	const pause = () => stop(true);
	window.addEventListener('blur', pause);
	document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
	new IntersectionObserver(([entry]) => {
		if (!entry.isIntersecting) pause();
	}).observe(panel);

	return {
		// Looking around with a second thumb must not release the walking controls.
		stopTour: () => { if (playing || position) stop(); },
		stopMoving: () => stop(),
	};
}
