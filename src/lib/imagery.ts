/**
 * Dance studio imagery — sourced from Unsplash with stable URLs.
 * Keep entries grouped so they're easy to swap later without hunting through components.
 */

export const studioImages = {
  hero:
    'https://images.unsplash.com/photo-1535525153412-5a42439a210d?auto=format&fit=crop&w=2000&q=80',
  heroAlt:
    'A dancer in a sunlit studio captured mid-motion in front of a long mirrored wall.',
  about:
    'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1600&q=80',
  aboutAlt:
    'Two dancers rehearsing choreography in a warm, naturally-lit studio space.',
  aboutDetail:
    'https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=1200&q=80',
  aboutDetailAlt:
    'Close detail of dance shoes resting on a polished wooden studio floor.',
  bookingAccent:
    'https://images.unsplash.com/photo-1524594152303-9fd13543fe6e?auto=format&fit=crop&w=1200&q=80',
  bookingAccentAlt:
    'Soft motion of a contemporary dancer in a minimalist studio.',
  ribbon: [
    'https://images.unsplash.com/photo-1508700929628-666bc8bd84ea?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1521120098171-bf3fe98efe2f?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1546464677-c25cd52e470a?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1518609571773-39b7d303a87b?auto=format&fit=crop&w=900&q=80',
  ],
};

/**
 * Visual treatments matched to common service names.
 * Falls back to a graceful default if a service name doesn't match.
 */
const serviceImageMap: { match: RegExp; image: string; alt: string }[] = [
  {
    match: /beginner|foundation|intro/i,
    image:
      'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1200&q=80',
    alt: 'An instructor leading a welcoming beginner-friendly studio class.',
  },
  {
    match: /hip[- ]?hop|street|urban/i,
    image:
      'https://images.unsplash.com/photo-1535525153412-5a42439a210d?auto=format&fit=crop&w=1200&q=80',
    alt: 'A dancer mid-pose during an energetic hip-hop studio session.',
  },
  {
    match: /ballet|barre|classical/i,
    image:
      'https://images.unsplash.com/photo-1518834107812-67b0b7c58434?auto=format&fit=crop&w=1200&q=80',
    alt: 'Dancers rehearsing ballet at a studio barre in soft light.',
  },
  {
    match: /contemporary|modern|lyrical/i,
    image:
      'https://images.unsplash.com/photo-1524594152303-9fd13543fe6e?auto=format&fit=crop&w=1200&q=80',
    alt: 'Contemporary dancer extending through expressive movement.',
  },
  {
    match: /private|one[- ]?on[- ]?one|1[- ]?on[- ]?1|solo/i,
    image:
      'https://images.unsplash.com/photo-1546464677-c25cd52e470a?auto=format&fit=crop&w=1200&q=80',
    alt: 'A focused private dance lesson inside a quiet studio.',
  },
  {
    match: /wedding|first[- ]?dance|couple/i,
    image:
      'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80',
    alt: 'A couple practicing their first dance choreography together.',
  },
  {
    match: /jazz/i,
    image:
      'https://images.unsplash.com/photo-1521120098171-bf3fe98efe2f?auto=format&fit=crop&w=1200&q=80',
    alt: 'Dancer holding a refined jazz line in a sunlit studio.',
  },
  {
    match: /latin|salsa|bachata|tango/i,
    image:
      'https://images.unsplash.com/photo-1508700929628-666bc8bd84ea?auto=format&fit=crop&w=1200&q=80',
    alt: 'Latin dance partners moving together with crisp framing.',
  },
];

const fallbackServiceImage = {
  image:
    'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1200&q=80',
  alt: 'A polished dance studio with natural light and a mirrored wall.',
};

export function getServiceImage(name: string): { image: string; alt: string } {
  for (const entry of serviceImageMap) {
    if (entry.match.test(name)) {
      return { image: entry.image, alt: entry.alt };
    }
  }
  return fallbackServiceImage;
}
