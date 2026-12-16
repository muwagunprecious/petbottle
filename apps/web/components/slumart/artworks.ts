export interface ArtworkItem {
  id: string;
  title: string;
  priceNaira: number;
  image: string;
  frame: 'wood' | 'black' | 'silver';
  medium: string;
  dimensions: string;
}

export const GALLERY_ARTWORKS: ArtworkItem[] = [
  { id: 'art-1', title: 'Lagos Crown I', priceNaira: 25000, image: '/slumart-ui/gallery/art-1.jpg', frame: 'wood', medium: 'Recycled paper collage on canvas', dimensions: '16 × 20 in · Framed' },
  { id: 'art-2', title: 'Azure Majesty', priceNaira: 30000, image: '/slumart-ui/gallery/art-2.jpg', frame: 'black', medium: 'Recycled paper collage on canvas', dimensions: '16 × 20 in · Framed' },
  { id: 'art-3', title: 'Emerald Gaze', priceNaira: 35000, image: '/slumart-ui/gallery/art-3.jpg', frame: 'silver', medium: 'Recycled paper collage on canvas', dimensions: '18 × 24 in · Framed' },
  { id: 'art-4', title: 'Ijora Muse', priceNaira: 40000, image: '/slumart-ui/gallery/art-4.jpg', frame: 'wood', medium: 'Recycled paper collage on canvas', dimensions: '18 × 24 in · Framed' },
  { id: 'art-5', title: 'Golden Horizon', priceNaira: 50000, image: '/slumart-ui/gallery/art-5.jpg', frame: 'black', medium: 'Mixed-media collage on board', dimensions: '20 × 24 in · Framed' },
  { id: 'art-6', title: 'Botanical Spirit', priceNaira: 65000, image: '/slumart-ui/gallery/art-6.jpg', frame: 'silver', medium: 'Mixed-media collage on canvas', dimensions: '20 × 28 in · Framed' },
  { id: 'art-7', title: 'Amber Silhouette', priceNaira: 75000, image: '/slumart-ui/gallery/art-7.jpg', frame: 'black', medium: 'Collector recycled collage', dimensions: '24 × 30 in · Framed' },
  { id: 'art-8', title: 'Lagoon Dreamer', priceNaira: 45000, image: '/slumart-ui/gallery/art-8.jpg', frame: 'wood', medium: 'Recycled paper collage on canvas', dimensions: '18 × 24 in · Framed' },
  { id: 'art-9', title: 'Resilience Study', priceNaira: 55000, image: '/slumart-ui/gallery/art-9.jpg', frame: 'black', medium: 'Recycled paper collage on canvas', dimensions: '20 × 24 in · Framed' },
  { id: 'art-10', title: 'Sunlit Paper', priceNaira: 60000, image: '/slumart-ui/gallery/art-10.jpg', frame: 'silver', medium: 'Mixed-media collage on canvas', dimensions: '20 × 28 in · Framed' },
  { id: 'art-11', title: 'Youth Portrait', priceNaira: 40000, image: '/slumart-ui/gallery/art-11.jpg', frame: 'wood', medium: 'Recycled paper collage on canvas', dimensions: '18 × 24 in · Framed' },
  { id: 'art-12', title: 'Onigbongbo Light', priceNaira: 70000, image: '/slumart-ui/gallery/art-12.jpg', frame: 'black', medium: 'Collector recycled collage', dimensions: '24 × 30 in · Framed' },
];

export function findArtworkById(id: string): ArtworkItem | undefined {
  return GALLERY_ARTWORKS.find((a) => a.id === id);
}
