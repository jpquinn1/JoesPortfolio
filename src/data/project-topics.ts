export const TOPICS = {
	embedded: 'Embedded & hardware',
	apps: 'Apps & tools',
	monitoring: 'Monitoring & automation',
	'3d': 'AR & 3D',
};

export type Topic = keyof typeof TOPICS;

// Each project appears in one topic. Search terms can overlap across topics
// and include skills that aren't spelled out in the short project description.
const projects: Record<string, [topic: Topic, aliases: string]> = {
	'radar-relay-iot': ['embedded', 'embedded systems hardware electronics device microcontroller IoT'],
	'starlink-cart-mount': ['embedded', 'hardware mechanical CAD 3D printing prototyping'],
	'field-hardware-cad': ['embedded', 'embedded systems hardware electronics CAD wiring 3D printing'],
	'iot-edge-fleet-tooling': ['embedded', 'embedded systems hardware device provisioning Linux'],

	'range-support-tool': ['apps', 'apps desktop tools support Mac Windows AI agents'],
	'range-studio-field': ['apps', 'apps iOS mobile AR 3D augmented reality survey'],
	'field-setup-studio': ['apps', 'apps iOS mobile offline'],
	'ball-rest-studio': ['apps', 'apps iOS mobile maps'],
	'shotlink-viewer': ['apps', 'apps tools desktop data search'],
	'application-tracker': ['apps', 'apps full stack web jobs'],

	'field-monitor': ['monitoring', 'monitoring reliability observability networking mobile'],
	'radar-noise-detector': ['monitoring', 'monitoring diagnostics signal processing'],
	'radar-bench-diagnostics': ['monitoring', 'monitoring diagnostics logs troubleshooting reliability'],
	'broadcast-metrics-collector': ['monitoring', 'monitoring observability telemetry metrics logging'],
	'grafana-zendesk-alert-automation': ['monitoring', 'monitoring alerting observability automation'],
	'broadcast-pipeline-monitor': ['monitoring', 'monitoring reliability observability dashboard'],
	'brane-wake': ['monitoring', 'home automation self hosted music server speakers'],

	'ar-tracing-studio': ['3d', 'AR augmented reality computer vision iOS mobile camera 3D'],
	'range-studio': ['3d', '3D visualization simulation mapping desktop'],
	'trace-creator': ['3d', 'AR 3D augmented reality computer vision iOS camera iPhone mobile'],
	'radar-golf-trace-calibration': ['3d', '3D computer vision camera calibration'],
	'summit-splat': ['3d', '3D Gaussian splatting reconstruction computer vision graphics hiking'],
};

export function topicFor(slug: string): Topic {
	if (!projects[slug]) throw new Error(`Add a topic for "${slug}" in src/data/project-topics.ts`);
	return projects[slug][0];
}

export function aliasesFor(slug: string) {
	return projects[slug][1];
}
