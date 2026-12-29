import mount from '../assets/work/cart-mount/foot-and-clamp.jpg';
import tee from '../assets/work/field-setup-studio/hole-15-ref-op.jpg';
import courseMap from '../assets/work/field-monitor/course-map.webp';

export const tournamentWeek = [
	{
		phase: 'On the carts',
		sprite: 'cart',
		image: mount,
		alt: 'The white plate I printed to fasten the Starlink pole to the cart’s wire basket.',
		title: 'Starlink Cart Mount',
		id: 'starlink-cart-mount',
		story: 'We borrow different carts every week. I printed a slotted plate so we could clamp a Starlink pole to the basket without drilling.',
	},
	{
		phase: 'Before the round',
		sprite: 'flag',
		image: tee,
		alt: 'On the 15th tee, I marked two landmarks 454 and 337 meters away with red and yellow arrows.',
		title: 'Field Setup Studio',
		id: 'field-setup-studio',
		story: 'On Sunday I covered holes 8 through 17. My iPhone app saved the radar measurements and photos at each tee, even without a signal.',
	},
	{
		phase: 'During play',
		sprite: 'tablet',
		image: courseMap,
		alt: 'My course map in the final round, with two orange dots marking carts on the 17th and 15th holes.',
		title: 'Field Monitor',
		id: 'field-monitor',
		story: 'By the final round the studio could check all six radars on my dashboard. I used the positions from the Starlink dishes to put both carts on the map.',
	},
] as const;
