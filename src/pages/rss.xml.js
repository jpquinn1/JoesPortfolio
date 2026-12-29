import { getCollection } from 'astro:content';
import rss from '@astrojs/rss';
import { SITE_DESCRIPTION, SITE_TITLE } from '../consts';

export async function GET(context) {
	const projects = (await getCollection('projects')).map(({ id, data }) => ({
		title: data.title,
		description: data.description,
		pubDate: data.updated,
		link: `/projects/${id}`,
	}));
	const posts = (await getCollection('journal')).map(({ id, data }) => ({
		title: data.title,
		description: data.description,
		pubDate: data.pubDate,
		link: `/life/${id}`,
	}));
	return rss({
		title: SITE_TITLE,
		description: SITE_DESCRIPTION,
		site: context.site,
		items: [...projects, ...posts].sort((a, b) => b.pubDate - a.pubDate),
	});
}
