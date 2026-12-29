/**
 * Titles, captions and order for the photos on the Life page.
 *
 * The photos themselves are found by folder. Every folder inside
 * `src/assets/personal/` becomes its own section:
 *
 *   src/assets/personal/2024/...        -> "2024"
 *   src/assets/personal/japan-2027/...  -> "japan-2027"
 *
 * To add a trip, make a folder, put the photos in it, and give it a title in
 * GROUPS. Then add a line for each photo to CAPTIONS. A photo shows up without
 * one, but the caption is all that people who can't see it get.
 *
 * Videos go in the same folders as .mp4 files. In `src/assets/video-previews/`,
 * put a .jpg with the same name for the picture on the page and, if the video is
 * large, a smaller .mp4 to play. "Save or share" always gives out the original.
 */

/** `order`: lower numbers come first. Folders that aren't listed count as 50. */
export const GROUPS: Record<string, { title?: string; order?: number }> = {
	'seattle-2025': { title: 'Seattle, 2025', order: 50 },
	'2024': { title: '2024', order: 100 },
};

/** Shown in a row at the top, in this order, and not repeated further down. */
export const FAVORITES = [
	'35E4342A-79E8-488E-8099-473D04738C1B.jpeg',
	'day6_OSUvsWU-036.jpeg',
	'seattlefavs-35.jpeg',
	'day5_OSUvsWU-049.jpeg',
	'DSC02470.jpeg',
];

/** What each photo shows, by file name. */
export const CAPTIONS: Record<string, string> = {
	'35E4342A-79E8-488E-8099-473D04738C1B.jpeg': 'A concrete arch bridge below a forest in fog',
	'DSC00495.jpeg': 'A spire of rock at night, with light trails from passing cars',
	'DSC00676.jpeg': 'A gray pickup truck in front of three spruce trees and a trail sign',
	'DSC00694.jpeg': 'The front of the pickup truck, up close',
	'DSC00731.jpeg': 'City lights at night from a small plane',
	'DSC01018.jpeg': 'Four people on a hillside at sunset, with the Golden Gate Bridge sticking out of the fog',
	'DSC01046.jpeg': 'A cargo ship passing under the Golden Gate Bridge at dusk',
	'DSC01289.jpeg': 'A road and a house on a hillside above the water',
	'DSC01300.jpeg': 'The top of the Golden Gate Bridge between green hills, under low clouds',
	'DSC01359.jpeg': 'A San Francisco street that ends in a garden and a flight of steps',
	'DSC01569.jpeg': 'Five friends with a flag in front of Haystack Rock',
	'DSC01650.jpeg': 'Haystack Rock and an empty beach',
	'DSC01902.jpeg': 'Sunlight coming through a forest',
	'DSC01970.jpeg': 'A lighthouse on a hillside above a bright sea',
	'DSC02052.jpeg': 'A grassy hill with one side worn away',
	'DSC02321.jpeg': 'A city, a long beach and a bay from above',
	'DSC02379.jpeg': 'Sunset over a rocky shore',
	'DSC02423.jpeg': 'The sea through the back window of a camper van, from the bed',
	'DSC02445.jpeg': 'A black car at night, with Coit Tower lit up behind it',
	'DSC02470.jpeg': 'A black car under rows of red lanterns at night',
	'DSC02485.jpeg': 'A San Francisco street with cable car tracks between tall buildings',
	'DSC02509.jpeg': 'Alcatraz from the water',
	'IMG_2113.jpeg': 'The edge of a large screen on a golf course in the evening sun',
	'IMG_2186.jpeg': 'A green, a bunker and a clubhouse at dusk',
	'IMG_3579.jpeg': 'A camper van parked behind the rocks at the edge of the sea',
	'IMG_3615.jpeg': 'A San Francisco cable car coming up the street',
	'8496D8F1-F49F-484C-936A-D4B86AF397C3.jpeg': 'Setting up a camera on a tripod on a foggy pebble beach',
	'day1_OSUvsWU-17.jpeg': 'Friends in a living room with a stack of pizza boxes',
	'day5_OSUvsWU-049.jpeg': 'The wake of a ferry, with people watching from the stern',
	'day5_OSUvsWU-087.jpeg': 'The Seattle skyline and the Space Needle across the water',
	'day6_OSUvsWU-024.jpeg': 'Waves breaking around a tall rock in the sea',
	'day6_OSUvsWU-036.jpeg': 'Friends looking for stones on a foggy pebble beach',
	'seattlefavs-08.jpeg': 'A white convertible passing an old stone building',
	'seattlefavs-09.jpeg': 'Four friends by the water at dusk',
	'seattlefavs-1.jpeg': 'A forested mountain under dark clouds, behind a dry lake bed',
	'seattlefavs-10.jpeg': 'The Seattle skyline at night',
	'seattlefavs-11.jpeg': 'The Seattle skyline at night, from farther away',
	'seattlefavs-12.jpeg': 'An empty market arcade under the neon sign of a meat company',
	'seattlefavs-13.jpeg': 'The Public Market Center sign at night',
	'seattlefavs-14.jpeg': 'A selfie with friends under the Public Market Center sign',
	'seattlefavs-15.jpeg': 'Six friends under a garden arch, some in Ohio State clothes',
	'seattlefavs-16.jpeg': 'A friend in front of the gum wall in Seattle',
	'seattlefavs-17.jpeg': 'Two friends next to the gum wall',
	'seattlefavs-18.jpeg': 'People outside a coffee shop on a brick street by the market',
	'seattlefavs-19.jpeg': 'The lanes of a ferry terminal next to the sea',
	'seattlefavs-2.jpeg': 'Tree stumps on the shore of a lake with low water',
	'seattlefavs-20.jpeg': 'Four friends on a ferry, with mountains in the distance',
	'seattlefavs-21.jpeg': 'A sailboat on calm water in the evening',
	'seattlefavs-23.jpeg': 'The Seattle skyline over dark blue water',
	'seattlefavs-24.jpeg': 'Four friends on a bench on the ferry',
	'seattlefavs-25.jpeg': 'Me on the deck of a ferry, with downtown Seattle behind',
	'seattlefavs-27.jpeg': 'Me by the railing of the ferry',
	'seattlefavs-28.jpeg': 'A table full of food, with rice served in a pineapple',
	'seattlefavs-29.jpeg': 'A friend in a parking lot by a foggy forest',
	'seattlefavs-3.jpeg': 'A fallen tree in a forest covered in moss',
	'seattlefavs-30.jpeg': 'A gap in the rocks that opens to the beach',
	'seattlefavs-31.jpeg': 'Brown surf around a tall rock in the sea',
	'seattlefavs-32.jpeg': 'Six friends on a foggy beach in front of a tall rock',
	'seattlefavs-33.jpeg': 'The same six friends, a moment later',
	'seattlefavs-34.jpeg': 'Cliffs and rocks in the mist at low tide',
	'seattlefavs-35.jpeg': 'A pink cloud over a dark forest',
	'seattlefavs-4.jpeg': 'Friends on a rock ledge high above a lake',
	'seattlefavs-5.jpeg': 'A friend on a ledge above a wide green valley',
	'seattlefavs-6.jpeg': 'Friends around a fallen tree in the forest',
	'seattlefavs-7.jpeg': 'Six friends under the same garden arch',
	'z-fishtosspikes.mp4': 'Fish being thrown at the Pike Place Fish Market',
};
