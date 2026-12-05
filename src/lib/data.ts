export const u = (id: string, w = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`;

export const heroImage = u("photo-1517841905240-472988babdf9", 900);

export const cityChips = ["Near me", "London", "Paris", "Dubai", "Istanbul", "Singapore", "Muscat"] as const;

// Placeholder testimonials — swap for your own verified reviews before launch.
const face = (id: string) => u(id, 160);

export const reviews = [
  { text: "Found the same room for less than on the big booking sites. Easy to use.", name: "Sample reviewer A", avatar: face("photo-1494790108377-be9c29b29330") },
  { text: "Clear prices from start to finish, no surprises at checkout.", name: "Sample reviewer B", avatar: face("photo-1507003211169-0a1dd7228f2d") },
  { text: "The price alert saved me money on my second trip. Will use again.", name: "Sample reviewer C", avatar: face("photo-1438761681033-6461ffad8d80") },
  { text: "Support answered within minutes and sorted out my dates.", name: "Sample reviewer D", avatar: face("photo-1500648767791-00dcc994a43e") },
  { text: "Simple, fast and the cheapest option I found for my city break.", name: "Sample reviewer E", avatar: face("photo-1544005313-94ddf0286df2") },
  { text: "Loved being able to compare everything in one place.", name: "Sample reviewer F", avatar: face("photo-1506794778202-cad84cf45f1d") },
  { text: "Booking took two minutes. The member price was a nice bonus.", name: "Sample reviewer G", avatar: face("photo-1534528741775-53994a69daeb") },
  { text: "Great deals and a really friendly team when I had a question.", name: "Sample reviewer H", avatar: face("photo-1539571696357-5a69c17a67c6") },
];

export const featureImages = {
  reserve: u("photo-1445019980597-93fa8acb246c", 1200),
  combine: u("photo-1611892440504-42a792e24d32", 1200),
  pay: u("photo-1556742049-0cfed4f6a45d", 1200),
  track: u("photo-1564501049412-61c2a3083791", 1200),
  calendar: u("photo-1506784983877-45594efa4cbe", 1200),
};

export const appLifestyleImage = u("photo-1530521954074-e64f6810b32d", 1400);
export const footerCtaImage = u("photo-1476514525535-07fb3b4ae5f1", 2000);

/** Wide destination photos for the home hero backdrop. */
export const destinationImages: { city: string; country: string; image: string }[] = [
  { city: "London", country: "United Kingdom", image: u("photo-1513635269975-59663e0ac1ad", 2000) },
  { city: "Paris", country: "France", image: u("photo-1502602898657-3e91760cbb34", 2000) },
  { city: "Dubai", country: "United Arab Emirates", image: u("photo-1512453979798-5ea266f8880c", 2000) },
  { city: "Istanbul", country: "Türkiye", image: u("photo-1524231757912-21f4fe3a7200", 2000) },
  { city: "Singapore", country: "Singapore", image: u("photo-1525625293386-3f8f99389edd", 2000) },
  { city: "Muscat", country: "Oman", image: u("photo-1584132967334-10e028bd69f7", 2000) },
];
