import sharp from 'sharp';

/**
 * Does this photo's file say where it was taken?
 *
 * The Life page offers the original files for saving, so a photo with GPS
 * coordinates in it gets a copy without them instead. The build check uses this too.
 *
 * @param {string} file
 * @returns {Promise<boolean>}
 */
export async function hasLocation(file) {
	const { exif } = await sharp(file).metadata();
	if (!exif) return false;
	const data = exif.subarray(exif.toString('latin1', 0, 4) === 'Exif' ? 6 : 0);
	const little = data.toString('latin1', 0, 2) === 'II';
	const u16 = (at) => (little ? data.readUInt16LE(at) : data.readUInt16BE(at));
	const u32 = (at) => (little ? data.readUInt32LE(at) : data.readUInt32BE(at));
	const entries = (at) => Array.from({ length: u16(at) }, (_, i) => at + 2 + i * 12);
	const gps = entries(u32(4)).find((entry) => u16(entry) === 0x8825);
	// Tags 2 and 4 are latitude and longitude.
	return gps !== undefined && entries(u32(gps + 8)).some((entry) => [2, 4].includes(u16(entry)));
}
