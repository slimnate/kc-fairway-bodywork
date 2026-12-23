/**
 * @typedef {Object} NavItem
 * @property {string} href - The URL or path the navigation item links to.
 * @property {string} text - The display text for the navigation item.
 * @property {boolean} [featured] - Optional flag to indicate if the item is featured.
 * @property {NavItem[]} [children] - Optional sub-pages shown under this item.
 */

/** @type {NavItem} */
const bookNowItem = {
	href: 'https://www.massagebook.com/therapists/kc-fairway-bodywork/services?src=external',
	text: 'Book Now',
	featured: true
};

/** Top navbar — primary pages + booking */
/** @type {NavItem[]} */
const navbarItems = [
	{
		href: '/services',
		text: 'Services',
		children: [
			{ href: '/structural-integration', text: 'Structural Integration' },
			{ href: '/golf', text: 'Golf' },
			{ href: '/myofascial-release', text: 'Myofascial Release' }
		]
	},
	{
		href: '/about',
		text: 'About',
		children: [{ href: '/contact', text: 'Contact' }]
	},
	{
		href: '/blog',
		text: 'Blog'
	},
	bookNowItem
];

/** Footer links — includes FAQ and Contact */
/** @type {NavItem[]} */
const footerNavItems = [
	{
		href: '/services',
		text: 'Services'
	},
	{
		href: '/myofascial-release',
		text: 'Myofascial Release'
	},
	{
		href: '/structural-integration',
		text: 'Structural Integration'
	},
	{
		href: '/golf',
		text: 'Golf'
	},
	{
		href: '/about',
		text: 'About'
	},
	{
		href: '/blog',
		text: 'Blog'
	},
	// Uncomment when real reviews are in src/lib/data/testimonials.js (see README).
	// {
	// 	href: '/testimonials',
	// 	text: 'Testimonials'
	// },
	{
		href: '/faq',
		text: 'FAQ'
	},
	{
		href: '/contact',
		text: 'Contact'
	},
	bookNowItem
];

/** @deprecated Use navbarItems or footerNavItems */
const navItems = footerNavItems;

export { navbarItems, footerNavItems, navItems };
