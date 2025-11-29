// src/constants/images.ts
import { GalleryImage } from '../types';

const categories = [
  'paisajes', 'retratos', 'arquitectura', 'animales', 'comida',
  'deportes', 'tecnologia', 'viajes', 'arte', 'moda',
  'naturaleza', 'urbano', 'macro', 'nocturna', 'playa'
];

const generateImages = (): GalleryImage[] => {
  const images: GalleryImage[] = [];
  
  for (let i = 1; i <= 100000; i++) {
    const category = categories[i % categories.length];
    
    // ✅ SOLUCIÓN: Usar la MISMA URL para thumbnail y fullSize
    const imageUrl = `https://picsum.photos/1200/800?random=${i}`;
    
    images.push({
      id: i.toString(),
      title: `Imagen ${i}`,
      category: category,
      thumbnail: imageUrl, // MISMA URL
      fullSize: imageUrl,  // MISMA URL
      timestamp: Date.now() - (i * 86400000),
    });
  }
  
  return images;
};

export const GALLERY_IMAGES: GalleryImage[] = generateImages();