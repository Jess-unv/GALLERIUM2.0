import React, { memo, useCallback, useState, useMemo } from 'react';
import {
  FlatList,
  StyleSheet,
  View,
  Dimensions,
  TouchableOpacity,
  Image,
  Text,
  ListRenderItemInfo,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { GalleryImage, GalleryGridProps, GalleryItemProps } from '../types';

const { width } = Dimensions.get('window');

// Importación simple sin tipos
const MaterialIcons = require('react-native-vector-icons/MaterialIcons').default;

const GalleryItem: React.FC<GalleryItemProps> = memo(({ item, onPress, size, layout, theme }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const handlePress = useCallback(() => {
    onPress(item);
  }, [item, onPress]);

  const handleLoadEnd = useCallback(() => {
    setIsLoading(false);
  }, []);

  const handleError = useCallback(() => {
    setIsLoading(false);
    setHasError(true);
  }, []);

  const itemStyle = layout === 'grid' 
    ? [styles.itemContainer, { width: size, height: size }]
    : [styles.listItemContainer, { width: width - 32, height: 120 }];

  return (
    <TouchableOpacity
      style={[itemStyle, { backgroundColor: theme.colors.card }]}
      onPress={handlePress}
      activeOpacity={0.8}
    >
      {isLoading && (
        <View style={styles.placeholder}>
          <ActivityIndicator size="small" color={theme.colors.primary} />
        </View>
      )}
      
      {!hasError ? (
        <Image
          source={{ uri: item.thumbnail }}
          style={layout === 'grid' ? styles.gridImage : styles.listImage}
          resizeMode="cover"
          onLoadEnd={handleLoadEnd}
          onError={handleError}
        />
      ) : (
        <View style={styles.errorContainer}>
          <MaterialIcons name="error-outline" size={24} color={theme.colors.textSecondary} />
          <Text style={[styles.errorText, { color: theme.colors.textSecondary }]}>Error</Text>
        </View>
      )}

      {layout === 'list' && (
        <View style={styles.listInfo}>
          <Text style={[styles.listTitle, { color: theme.colors.text }]} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={[styles.listCategory, { color: theme.colors.textSecondary }]}>
            {getCategoryDisplayName(item.category)}
          </Text>
        </View>
      )}

      <View style={[styles.categoryBadge, { backgroundColor: theme.colors.primary }]}>
        <Text style={styles.categoryText}>
          {item.category.substring(0, 1).toUpperCase()}
        </Text>
      </View>
    </TouchableOpacity>
  );
});

const GalleryGrid: React.FC<GalleryGridProps> = memo(({ 
  images, 
  onImagePress, 
  layout, 
  theme,
  onRefresh,
  refreshing = false 
}) => {
  const GridView = useMemo(() => (
    <FlatList
      data={images}
      key="grid"
      keyExtractor={(item: GalleryImage) => item.id}
      renderItem={({ item }: ListRenderItemInfo<GalleryImage>) => (
        <GalleryItem
          item={item}
          onPress={onImagePress}
          size={(width - 32) / 3}
          layout="grid"
          theme={theme}
        />
      )}
      numColumns={3}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.listContent}
      refreshControl={onRefresh ? (
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[theme.colors.primary]}
          tintColor={theme.colors.primary}
          title="Actualizando..."
          titleColor={theme.colors.text}
        />
      ) : undefined}
      maxToRenderPerBatch={4}
      windowSize={3}
      initialNumToRender={8}
      removeClippedSubviews={true}
      updateCellsBatchingPeriod={100}
      scrollEventThrottle={50}
      decelerationRate="normal"
    />
  ), [images, onImagePress, theme, onRefresh, refreshing]);

  const getItemLayout = useCallback((
    data: ArrayLike<GalleryImage> | null | undefined, 
    index: number
  ) => {
    const itemHeight = 120 + 8;
    return {
      length: itemHeight,
      offset: itemHeight * index,
      index,
    };
  }, []);

  const ListView = useMemo(() => (
    <FlatList
      data={images}
      key="list"
      keyExtractor={(item: GalleryImage) => item.id}
      renderItem={({ item }: ListRenderItemInfo<GalleryImage>) => (
        <GalleryItem
          item={item}
          onPress={onImagePress}
          size={120}
          layout="list"
          theme={theme}
        />
      )}
      numColumns={1}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.listContent}
      refreshControl={onRefresh ? (
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[theme.colors.primary]}
          tintColor={theme.colors.primary}
          title="Actualizando..."
          titleColor={theme.colors.text}
        />
      ) : undefined}
      maxToRenderPerBatch={4}
      windowSize={3}
      initialNumToRender={8}
      removeClippedSubviews={true}
      updateCellsBatchingPeriod={100}
      getItemLayout={getItemLayout}
      scrollEventThrottle={50}
      decelerationRate="normal"
    />
  ), [images, onImagePress, theme, onRefresh, refreshing, getItemLayout]);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {images.length === 0 ? (
        <View style={styles.emptyState}>
          <MaterialIcons name="image-search" size={64} color={theme.colors.textSecondary} />
          <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
            No se encontraron imagenes
          </Text>
          <Text style={[styles.emptySubtitle, { color: theme.colors.textSecondary }]}>
            Selecciona otra categoria
          </Text>
        </View>
      ) : (
        layout === 'grid' ? GridView : ListView
      )}
    </View>
  );
});

const getCategoryDisplayName = (category: string) => {
  const displayNames: { [key: string]: string } = {
    'all': 'Todo',
    'paisajes': 'Paisajes',
    'retratos': 'Retratos',
    'arquitectura': 'Arquitectura',
    'animales': 'Animales',
    'comida': 'Comida',
    'deportes': 'Deportes',
    'tecnologia': 'Tecnologia',
    'viajes': 'Viajes',
    'arte': 'Arte',
    'moda': 'Moda',
    'naturaleza': 'Naturaleza',
    'urbano': 'Urbano',
    'macro': 'Macro',
    'nocturna': 'Nocturna',
    'playa': 'Playa'
  };
  return displayNames[category] || category;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: 8,
  },
  itemContainer: {
    margin: 4,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  listItemContainer: {
    margin: 4,
    borderRadius: 12,
    overflow: 'hidden',
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  listImage: {
    width: 120,
    height: '100%',
  },
  listInfo: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
  },
  listTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  listCategory: {
    fontSize: 12,
  },
  categoryBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    borderRadius: 8,
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryText: {
    color: '#ffffff',
    fontSize: 8,
    fontWeight: 'bold',
  },
  placeholder: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
  errorContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    gap: 4,
  },
  errorText: {
    fontSize: 10,
    fontWeight: '500',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    gap: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default GalleryGrid;