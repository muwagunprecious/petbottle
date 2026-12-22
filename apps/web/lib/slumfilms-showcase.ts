export interface ShowcaseRelease {
  id: string;
  title: string;
  slug: string;
  description: string;
  category_id: null;
  content_type: 'documentary' | 'movie' | 'series' | 'exclusive' | 'behind_the_scenes' | 'education';
  tags: string[];
  thumbnail_url: string;
  poster_url: string;
  streaming_provider: 'external_url';
  duration_seconds: number;
  content_rating: string;
  featured: boolean;
  release_date: string;
  category: { id: string; name: string; slug: string };
  watchProgress: null;
  videoUrl: string;
  score?: string;
  metaLabel?: string;
  year?: string;
}

export const SLUMFILMS_PUBLIC_SHOWCASE: ShowcaseRelease[] = [
  {
    id: 'showcase-azikiwe',
    title: 'ZIK OF AFRICA',
    slug: 'zik-of-africa-nnamdi-azikiwe',
    description:
      'From journalism and pan-African defiance to becoming Nigeria’s first President — the story of Nnamdi Azikiwe and the birth of a republic.',
    category_id: null,
    content_type: 'series',
    tags: ['anim', 'biography', 'drama', 'documentary', 'original', 'trending', 'popular', 'premiers'],
    thumbnail_url: '/slumart-ui/slumfilms/azikiwe-cover.webp',
    poster_url: '/slumart-ui/slumfilms/azikiwe-poster.webp',
    streaming_provider: 'external_url',
    duration_seconds: 210,
    content_rating: '12+',
    featured: true,
    release_date: '2026-04-20T00:00:00.000Z',
    category: { id: 'cat-orig', name: 'SlumFilms Original', slug: 'slumfilms-original' },
    watchProgress: null,
    videoUrl: '/slumart-ui/cnn/cnn_myfreedomday_slumart.mp4',
    score: '8.9',
    year: '1963',
    metaLabel: '1 Season',
  },
  {
    id: 'showcase-murtala',
    title: 'THE REFORMER',
    slug: 'the-reformer-murtala-muhammed',
    description:
      'Two hundred decisive days that shook Lagos, carved Abuja onto the map, and reshaped Nigeria’s place across Africa.',
    category_id: null,
    content_type: 'movie',
    tags: ['action', 'anim', 'biography', 'drama', 'original', 'trending', 'premiers'],
    thumbnail_url: '/slumart-ui/slumfilms/murtala-cover.webp',
    poster_url: '/slumart-ui/slumfilms/murtala-poster.webp',
    streaming_provider: 'external_url',
    duration_seconds: 210,
    content_rating: '13+',
    featured: false,
    release_date: '2026-04-16T00:00:00.000Z',
    category: { id: 'cat-movies', name: 'Movies', slug: 'movies' },
    watchProgress: null,
    videoUrl: '/slumart-ui/cnn/cnn_myfreedomday_slumart.mp4',
    score: '8.8',
    year: '1975',
    metaLabel: 'Feature Film',
  },
  {
    id: 'showcase-obasanjo',
    title: 'THE RETURN',
    slug: 'the-return-olusegun-obasanjo',
    description:
      'Soldier, prisoner, and two-term democratic president — Olusegun Obasanjo’s dramatic journey back to Nigeria’s highest office.',
    category_id: null,
    content_type: 'series',
    tags: ['biography', 'drama', 'adventure', 'popular', 'original', 'trending'],
    thumbnail_url: '/slumart-ui/slumfilms/obasanjo-cover.webp',
    poster_url: '/slumart-ui/slumfilms/obasanjo-poster.webp',
    streaming_provider: 'external_url',
    duration_seconds: 210,
    content_rating: '12+',
    featured: false,
    release_date: '2026-04-12T00:00:00.000Z',
    category: { id: 'cat-series', name: 'Series', slug: 'series' },
    watchProgress: null,
    videoUrl: '/slumart-ui/cnn/cnn_myfreedomday_slumart.mp4',
    score: '8.6',
    year: '1999',
    metaLabel: '2 Seasons',
  },
  {
    id: 'showcase-yaradua',
    title: 'SEVEN POINTS',
    slug: 'seven-points-umaru-yaradua',
    description:
      'A quiet scholar enters Aso Rock with a bold pact for rule of law, Niger Delta peace, and lasting national reform.',
    category_id: null,
    content_type: 'documentary',
    tags: ['documentary', 'biography', 'drama', 'popular', 'premiers'],
    thumbnail_url: '/slumart-ui/slumfilms/yaradua-cover.webp',
    poster_url: '/slumart-ui/slumfilms/yaradua-poster.webp',
    streaming_provider: 'external_url',
    duration_seconds: 210,
    content_rating: '7+',
    featured: false,
    release_date: '2026-04-08T00:00:00.000Z',
    category: { id: 'cat-doc', name: 'Documentary', slug: 'documentaries' },
    watchProgress: null,
    videoUrl: '/slumart-ui/cnn/cnn_myfreedomday_slumart.mp4',
    score: '8.5',
    year: '2007',
    metaLabel: 'Docuseries',
  },
  {
    id: 'showcase-jonathan',
    title: 'NEW DAWN',
    slug: 'new-dawn-goodluck-jonathan',
    description:
      'From the creeks of Bayelsa to the presidency — and the historic phone call that redefined peaceful democracy in West Africa.',
    category_id: null,
    content_type: 'exclusive',
    tags: ['biography', 'comedy', 'drama', 'documentary', 'original', 'trending'],
    thumbnail_url: '/slumart-ui/slumfilms/jonathan-cover.webp',
    poster_url: '/slumart-ui/slumfilms/jonathan-poster.webp',
    streaming_provider: 'external_url',
    duration_seconds: 210,
    content_rating: '7+',
    featured: false,
    release_date: '2026-04-05T00:00:00.000Z',
    category: { id: 'cat-excl', name: 'Exclusive', slug: 'exclusive' },
    watchProgress: null,
    videoUrl: '/slumart-ui/cnn/cnn_myfreedomday_slumart.mp4',
    score: '8.3',
    year: '2010',
    metaLabel: 'Special',
  },
  {
    id: 'showcase-buhari',
    title: 'THE GENERAL',
    slug: 'the-general-muhammadu-buhari',
    description:
      'Discipline, austerity, and a decades-long quest for power — charting Muhammadu Buhari from 1983 through two terms in Abuja.',
    category_id: null,
    content_type: 'movie',
    tags: ['action', 'crime', 'biography', 'drama', 'popular', 'trending', 'premiers'],
    thumbnail_url: '/slumart-ui/slumfilms/buhari-cover.webp',
    poster_url: '/slumart-ui/slumfilms/buhari-poster.webp',
    streaming_provider: 'external_url',
    duration_seconds: 210,
    content_rating: '13+',
    featured: false,
    release_date: '2026-04-01T00:00:00.000Z',
    category: { id: 'cat-movies', name: 'Movies', slug: 'movies' },
    watchProgress: null,
    videoUrl: '/slumart-ui/cnn/cnn_myfreedomday_slumart.mp4',
    score: '8.4',
    year: '2015',
    metaLabel: 'Feature Film',
  },
];
