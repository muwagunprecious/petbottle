export interface ShowcaseRelease {
  id: string;
  title: string;
  slug: string;
  description: string;
  category_id: null;
  content_type: 'documentary' | 'movie' | 'exclusive' | 'behind_the_scenes' | 'education';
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
}

export const SLUMFILMS_PUBLIC_SHOWCASE: ShowcaseRelease[] = [
  {
    id: 'showcase-bottles-to-classrooms',
    title: 'Bottles to Classrooms',
    slug: 'bottles-to-classrooms',
    description:
      'Step inside Ijora Badia and follow Adetunwase Adenle as Slum Art youth turn discarded plastic bottles into radiant schools, film studios, and safe futures.',
    category_id: null,
    content_type: 'documentary',
    tags: ['pet-school', 'ijora-badia', 'slum-art'],
    thumbnail_url: '/slumart-ui/pet-school-unveiling-1600.jpg',
    poster_url: '/slumart-ui/pet-glide/pet-1.jpg',
    streaming_provider: 'external_url',
    duration_seconds: 210,
    content_rating: 'PG',
    featured: true,
    release_date: '2026-04-14T00:00:00.000Z',
    category: { id: 'cat-doc', name: 'Documentaries', slug: 'documentaries' },
    watchProgress: null,
    videoUrl: '/slumart-ui/cnn/cnn_myfreedomday_slumart.mp4',
  },
  {
    id: 'showcase-build-with-me',
    title: 'Build With Me: 36 States',
    slug: 'build-with-me-36-states',
    description:
      'Four-time Guinness World Records holder Adetunwase Adenle shares the mission to construct 36 sustainable PET-bottle schools across Nigeria.',
    category_id: null,
    content_type: 'movie',
    tags: ['gwr', 'nigeria', 'education'],
    thumbnail_url: '/slumart-ui/pet-glide/pet-2.jpg',
    poster_url: '/slumart-ui/pet-glide/pet-2.jpg',
    streaming_provider: 'external_url',
    duration_seconds: 210,
    content_rating: 'PG',
    featured: false,
    release_date: '2026-04-10T00:00:00.000Z',
    category: { id: 'cat-movies', name: 'Movies', slug: 'movies' },
    watchProgress: null,
    videoUrl: '/slumart-ui/cnn/cnn_myfreedomday_slumart.mp4',
  },
  {
    id: 'showcase-portraits-of-freedom',
    title: 'Portraits of Freedom (#MyFreedomDay)',
    slug: 'portraits-of-freedom',
    description:
      'Young Slum Art artists honor CNN International reporters with handcrafted recycled-paper mosaic portraits that inspire communities worldwide.',
    category_id: null,
    content_type: 'exclusive',
    tags: ['cnn', 'collage', 'freedom'],
    thumbnail_url: '/slumart-ui/foundation/lagos-freedom-collage.jpg',
    poster_url: '/slumart-ui/story-children-art.jpg',
    streaming_provider: 'external_url',
    duration_seconds: 210,
    content_rating: 'G',
    featured: false,
    release_date: '2026-04-14T00:00:00.000Z',
    category: { id: 'cat-excl', name: 'Exclusive', slug: 'exclusive' },
    watchProgress: null,
    videoUrl: '/slumart-ui/cnn/cnn_myfreedomday_slumart.mp4',
  },
  {
    id: 'showcase-inside-pet-classroom',
    title: 'Inside the PET-Bottle Classroom',
    slug: 'inside-pet-bottle-classroom',
    description:
      'Paint, music, technology, and joyful learning inside Nigeria’s signature plastic-bottle classrooms in Lagos.',
    category_id: null,
    content_type: 'behind_the_scenes',
    tags: ['classroom', 'children', 'art'],
    thumbnail_url: '/slumart-ui/pet-school-kids.jpg',
    poster_url: '/slumart-ui/pet-glide/pet-9.jpg',
    streaming_provider: 'external_url',
    duration_seconds: 210,
    content_rating: 'G',
    featured: false,
    release_date: '2026-04-05T00:00:00.000Z',
    category: { id: 'cat-bts', name: 'Behind the Scenes', slug: 'behind-the-scenes' },
    watchProgress: null,
    videoUrl: '/slumart-ui/cnn/cnn_myfreedomday_slumart.mp4',
  },
];
