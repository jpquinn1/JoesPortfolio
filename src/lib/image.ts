import type { ImageMetadata } from 'astro';

/**
 * How large a picture is.
 *
 * Reading `image.width` directly makes Astro publish the original file next to the
 * smaller versions. Astro's own components read a copy to avoid that, and so does this.
 */
export function sizeOf(image: ImageMetadata): { width: number; height: number } {
	return (image as ImageMetadata & { clone?: ImageMetadata }).clone ?? image;
}
