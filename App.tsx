import React, { useState, useMemo, useCallback } from 'react';
import { 
  StyleSheet, 
  View, 
  SafeAreaView,
  Platform,
  StatusBar,
  Dimensions,
  Alert 
} from 'react-native';

// Componentes
import GalleryGrid from './src/components/GalleryGrid';
import CategorySelector from './src/components/CategorySelector';
import ImageModal from './src/components/ImageModal';
import Header from './src/components/Header';
import ProfileModal from './src/components/ProfileModal';

// Hooks
import { useTheme } from './src/hooks/useTheme';
import { useImageCache } from './src/hooks/useImageCache';

// Datos y tipos
import { GALLERY_IMAGES } from './src/constants/images';
import { GalleryImage } from './src/types';

const { width } = Dimensions.get('window');

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null);
  const [profileModalVisible, setProfileModalVisible] = useState<boolean>(false);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const { theme, layout, offlineMode, toggleTheme, toggleLayout, toggleOfflineMode } = useTheme();
  const { clearCache, currentCacheSize } = useImageCache(offlineMode);

  const filteredImages = useMemo(() => {
    console.time('filterImages');
    let result;
    
    if (selectedCategory === 'all') {
      result = GALLERY_IMAGES;
    } else {
      result = GALLERY_IMAGES.filter(img => img.category === selectedCategory);
    }
    
    console.timeEnd('filterImages');
    console.log(`Filtradas ${result.length} imagenes`);
    return result;
  }, [selectedCategory]);

  const categories = useMemo(() => {
    return ['all', ...new Set(GALLERY_IMAGES.map(img => img.category))];
  }, []);

  const handleImagePress = (image: GalleryImage) => {
    setSelectedImage(image);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setSelectedImage(null);
    setIsModalOpen(false);
  };

  const handleProfilePress = () => {
    console.log('Opening profile modal');
    setProfileModalVisible(true);
  };

  const handleCloseProfileModal = () => {
    console.log('Closing profile modal');
    setProfileModalVisible(false);
  };

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      Alert.alert('Actualizado', 'Galeria actualizada correctamente');
    }, 1000);
  }, []);

  const handleShareImage = useCallback((image: GalleryImage) => {
    console.log('Sharing image:', image.title);
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <SafeAreaView style={styles.safeArea}>
        <Header 
          onProfilePress={handleProfilePress}
          theme={theme}
          onThemeChange={toggleTheme}
          onLayoutChange={toggleLayout}
          layout={layout}
        />

        <CategorySelector
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          theme={theme}
        />

        <GalleryGrid
          images={filteredImages}
          onImagePress={handleImagePress}
          layout={layout}
          theme={theme}
          onRefresh={handleRefresh}
          refreshing={refreshing}
        />

        <ImageModal
          image={selectedImage}
          visible={isModalOpen}
          onClose={handleCloseModal}
          theme={theme}
          onShare={handleShareImage}
        />

        <ProfileModal
          visible={profileModalVisible}
          onClose={handleCloseProfileModal}
          theme={theme}
          offlineMode={offlineMode}
          onToggleOfflineMode={toggleOfflineMode}
          onClearCache={clearCache}
          cacheSize={currentCacheSize}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
});