import { CONTACT_EMAIL } from '#lib/config.ts';

/**
 * Vet Crew organization and social accounts shown in the footer and mobile menu.
 */
export const SOCIAL_NAMES: Record<string, string> = {
	inst: 'Instagram',
	fb: 'Facebook',
	tt: 'TikTok',
	x: 'X',
	mail: 'Email'
};

export const ORGANIZATIONS = [
	{
		id: 'vetcrew',
		name: 'Vet Crew',
		url: 'https://sites.google.com/view/vetcrew',
		logo: '/images/logo/vetcrew_logo.webp',
		logoWidth: 529,
		logoHeight: 541,
		socials: [
			{
				id: 'inst',
				url: 'https://www.instagram.com/vet.crew/',
				icon: '/images/social_media/social_media_instagram_se512.svg'
			},
			{
				id: 'fb',
				url: 'https://www.facebook.com/vet.crew/',
				icon: '/images/social_media/social_media_facebook_se512.svg'
			},
			{
				id: 'tt',
				url: 'https://www.tiktok.com/@vet.crew',
				icon: '/images/social_media/social_media_tiktok_se512.svg'
			},
			{
				id: 'x',
				url: 'https://x.com/crew_vet',
				icon: '/images/social_media/Twitter-SE-512-50q.png'
			},
			{
				id: 'mail',
				url: `mailto:${CONTACT_EMAIL.vetcrew}`,
				icon: '/images/social_media/Gmail_Logo_512px-50q.png'
			}
		]
	}
];
