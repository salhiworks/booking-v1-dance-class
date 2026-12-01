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
    'https://images.unsplash.com/photo-1522642888367-8d98750c243c?auto=format&fit=crop&w=1600&q=80',
  aboutAlt:
    'Four dancers moving through the same choreography in a black-and-white rehearsal shot.',
  aboutDetail:
    'https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=1200&q=80',
  aboutDetailAlt:
    'A dancer in wide-leg trousers mid-pose, arms outstretched, under soft stage light.',
  bookingAccent:
    'https://images.unsplash.com/photo-1524594152303-9fd13543fe6e?auto=format&fit=crop&w=1200&q=80',
  bookingAccentAlt:
    'Soft motion of a contemporary dancer in a minimalist studio.',
  ribbon: [
    'https://images.unsplash.com/photo-1508700929628-666bc8bd84ea?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1518834107812-67b0b7c58434?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1524594152303-9fd13543fe6e?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1775469727319-4619fc2c5e58?auto=format&fit=crop&w=900&q=80',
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
      'https://images.unsplash.com/photo-1504609813442-a8924e83f76e?auto=format&fit=crop&w=1200&q=80',
    alt: 'A large group of people dancing together across a warmly lit floor.',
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
      'https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=1200&q=80',
    alt: 'A solo dancer mid-move against a plain studio backdrop.',
  },
  {
    match: /wedding|first[- ]?dance|couple/i,
    image:
      'https://images.unsplash.com/photo-1498761560229-39e74b243558?auto=format&fit=crop&w=1200&q=80',
    alt: 'A couple in a close dance hold, hands joined.',
  },
  {
    match: /jazz/i,
    image:
      'https://images.unsplash.com/photo-1508700929628-666bc8bd84ea?auto=format&fit=crop&w=1200&q=80',
    alt: 'A dancer performing on stage under red lights.',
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
    'https://images.unsplash.com/photo-1504609813442-a8924e83f76e?auto=format&fit=crop&w=1200&q=80',
  alt: 'A large group of people dancing together across a warmly lit floor.',
};

export function getServiceImage(name: string): { image: string; alt: string } {
  for (const entry of serviceImageMap) {
    if (entry.match.test(name)) {
      return { image: entry.image, alt: entry.alt };
    }
  }
  return fallbackServiceImage;
}
