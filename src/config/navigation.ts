export interface NavItem {
  label: string;
  href: string;
}

export const navItems: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Books', href: '/books' },
  { label: 'Blog', href: '/blog' },
  { label: 'Events', href: '/events' },
  { label: 'Contact', href: '/contact' },
  // { label: 'TV/Film', href: '/tv-film' },
];

// Placeholder values -- replace with real details before launch.
export const siteConfig = {
  name: 'RFKacey',
  title: 'RFKacey | Author',
  description: 'The official website of author RFKacey.',
  url: 'https://www.rfkacey.com',
  author: {
    name: 'RFKacey',
    bio: 'RFKacey is writer of mystery, suspense, and psychological thriller stories featuring Detective Reed Kuiper.',
    image: '/images/author.jpg',
  },
  social: {
    blusky: 'https://bsky.app/profile/rfkacey.bsky.social',
    substack: 'https://rfkacey.substack.com',
    amazon: 'https://www.amazon.com/author/rfkacey',
  },
} as const;
