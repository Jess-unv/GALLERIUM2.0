import { useState, useEffect } from 'react';
import { Alert } from 'react-native';

interface CacheItem {
  uri: string;
  data: string;
  timestamp: number;
  size: number;
}

const MAX_CACHE_SIZE = 50 * 1024 * 1024;

export const useImageCache = (offlineMode: boolean) => {
  const [cache, setCache] = useState<Map<string, CacheItem>>(new Map());
  const [currentCacheSize, setCurrentCacheSize] = useState(0);

  useEffect(() => {
    if (offlineMode) {
      preCacheCriticalImages();
    }
  }, [offlineMode]);

  const preCacheCriticalImages = async () => {
    console.log('Pre-caching images for offline mode...');
  };

  const addToCache = async (uri: string, data: string, size: number) => {
    if (currentCacheSize + size > MAX_CACHE_SIZE) {
      clearOldCacheItems();
    }

    setCache(prev => {
      const newCache = new Map(prev);
      newCache.set(uri, {
        uri,
        data,
        timestamp: Date.now(),
        size
      });
      return newCache;
    });

    setCurrentCacheSize(prev => prev + size);
  };

  const clearOldCacheItems = () => {
    const sortedItems = Array.from(cache.entries())
      .sort((a, b) => a[1].timestamp - b[1].timestamp);

    let sizeToClear = 0;
    const itemsToRemove: string[] = [];

    for (const [uri, item] of sortedItems) {
      if (sizeToClear >= MAX_CACHE_SIZE * 0.3) break;
      itemsToRemove.push(uri);
      sizeToClear += item.size;
    }

    setCache(prev => {
      const newCache = new Map(prev);
      itemsToRemove.forEach(uri => newCache.delete(uri));
      return newCache;
    });

    setCurrentCacheSize(prev => prev - sizeToClear);
  };

  const getCachedImage = (uri: string): CacheItem | undefined => {
    return cache.get(uri);
  };

  const clearCache = () => {
    setCache(new Map());
    setCurrentCacheSize(0);
    Alert.alert('Exito', 'Cache limpiado correctamente');
  };

  return {
    addToCache,
    getCachedImage,
    clearCache,
    currentCacheSize,
    maxCacheSize: MAX_CACHE_SIZE,
  };
};