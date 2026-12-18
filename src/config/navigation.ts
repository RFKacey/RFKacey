export interface NavItem {
  label: string;
  href: string;
}

/** Links to other sites (e.g. Spotify) open in a new tab. */
export const isExternal = (href: string) => /^https?:\/\//.test(href);

/** Extra attributes for nav links; empty for internal links. */
export const externalLinkAttrs = (href: string) =>
  isExternal(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {};

export const navItems: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Books', href: '/books' },
  { label: 'Blog', href: '/blog' },
  { label: 'Podcast', href: 'https://open.spotify.com/show/5ZaQa2BRvvlSbji2B6wsmN' },
  { label: 'Events', href: '/events' },
  { label: 'Contact', href: '/contact' },
];

// Placeholder values -- replace with real details before launch.
export const siteConfig = {
  name: 'R.F. Kacey',
  title: 'R.F. Kacey | Author',
  description: 'The official website of author R.F. Kacey.',
  tagline: 'Mystery, suspense, and psychological thrillers from the pen of R.F. Kacey.',
  url: 'https://www.rfkacey.com',
  ogImage: '/images/og-default.jpg',
  heroImage: '/images/hero/main-hero.jpg',
  author: {
    name: 'R.F. Kacey',
    bio: 'R.F. Kacey is a writer of mystery, suspense, and psychological thriller stories featuring Detective Reed Kuiper.',
    image: '/images/author-photo.jpg',
  },
  social: {
    blusky: 'https://bsky.app/profile/rfkacey.bsky.social',
    substack: 'https://rfkacey.substack.com',
    amazon: 'https://www.amazon.com/author/rfkacey',
  },
} as const;

const socialLabels: Record<keyof typeof siteConfig.social, string> = {
  blusky: 'Bluesky',
  substack: 'Substack',
  amazon: 'Amazon',
};

/** Social profiles with display names, in the order listed in `siteConfig.social`. */
export const socialLinks = Object.entries(siteConfig.social).map(([key, url]) => ({
  label: socialLabels[key as keyof typeof siteConfig.social],
  url,
}));
