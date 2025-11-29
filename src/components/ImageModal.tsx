import React, { memo, useState, useCallback, useRef } from 'react';
import {
  Modal,
  View,
  Image,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  Share,
  Alert,
  PanResponder,
  Animated,
} from 'react-native';
import { ImageModalProps } from '../types';
import Icon from 'react-native-vector-icons/MaterialIcons';

const { width, height } = Dimensions.get('window');

const ImageModal: React.FC<ImageModalProps> = memo(({ 
  image, 
  visible, 
  onClose, 
  theme,
  onShare 
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  
  // Refs para animaciones y gestos
  const scale = useRef(new Animated.Value(1)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  
  // Estado para tracking de gestos
  const lastScale = useRef(1);
  const lastTranslate = useRef({ x: 0, y: 0 });
  const isZoomed = useRef(false);
  const initialDistance = useRef(0);

  // Gestos mejorados como Google Photos
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: (evt, gestureState) => true,
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        return evt.nativeEvent.touches.length === 2 || isZoomed.current;
      },
      
      onPanResponderGrant: (evt, gestureState) => {
        const touches = evt.nativeEvent.touches;
        
        if (touches.length === 2) {
          // Calcular distancia inicial para gesto de pellizcar
          const touch1 = touches[0];
          const touch2 = touches[1];
          const dx = touch1.pageX - touch2.pageX;
          const dy = touch1.pageY - touch2.pageY;
          initialDistance.current = Math.sqrt(dx * dx + dy * dy);
        }
        
        lastScale.current = scale._value;
        lastTranslate.current = {
          x: translateX._value,
          y: translateY._value
        };
      },

      onPanResponderMove: (evt, gestureState) => {
        const touches = evt.nativeEvent.touches;
        
        if (touches.length === 2) {
          // Gestos de pellizcar (zoom)
          handlePinchGesture(evt);
        } else if (isZoomed.current && touches.length === 1) {
          // Gestos de arrastre cuando está zoomed
          handlePanGesture(gestureState);
        }
      },

      onPanResponderRelease: () => {
        adjustBounds();
      },
    })
  ).current;

  const handlePinchGesture = (evt: any) => {
    const touches = evt.nativeEvent.touches;
    
    if (touches.length !== 2 || initialDistance.current === 0) return;

    const touch1 = touches[0];
    const touch2 = touches[1];
    
    // Calcular distancia actual entre dedos
    const dx = touch1.pageX - touch2.pageX;
    const dy = touch1.pageY - touch2.pageY;
    const currentDistance = Math.sqrt(dx * dx + dy * dy);
    
    // Calcular factor de escala basado en cambio de distancia
    let scaleFactor = currentDistance / initialDistance.current;
    let newScale = lastScale.current * scaleFactor;
    
    // Limitar escala (1x a 10x como Google Photos)
    newScale = Math.max(1, Math.min(newScale, 10));
    
    // Aplicar transformación suave
    scale.setValue(newScale);
    isZoomed.current = newScale > 1.1;
  };

  const handlePanGesture = (gestureState: any) => {
    if (!isZoomed.current) return;

    const { dx, dy } = gestureState;
    const currentScale = scale._value;
    
    // Calcular límites de desplazamiento basados en el nivel de zoom
    const maxTranslateX = (currentScale - 1) * (width * 0.95) / 2;
    const maxTranslateY = (currentScale - 1) * (height * 0.6) / 2;
    
    const newX = lastTranslate.current.x + dx / currentScale;
    const newY = lastTranslate.current.y + dy / currentScale;
    
    // Aplicar límites
    translateX.setValue(Math.max(-maxTranslateX, Math.min(maxTranslateX, newX)));
    translateY.setValue(Math.max(-maxTranslateY, Math.min(maxTranslateY, newY)));
  };

  const adjustBounds = () => {
    const currentScale = scale._value;
    
    if (currentScale < 1.1) {
      // Reset si el zoom es muy pequeño
      handleResetZoom();
    }
    
    // Actualizar última posición
    lastTranslate.current = {
      x: translateX._value,
      y: translateY._value
    };
  };

  const handleLoadStart = useCallback(() => {
    setIsLoading(true);
    setImageError(false);
  }, []);

  const handleLoadEnd = useCallback(() => {
    setIsLoading(false);
  }, []);

  const handleError = useCallback(() => {
    setIsLoading(false);
    setImageError(true);
  }, []);

  const handleShare = useCallback(async () => {
    if (!image) return;

    try {
      const shareOptions = {
        title: image.title,
        message: `Mira esta imagen: ${image.title}`,
        url: image.fullSize,
      };

      const result = await Share.share(shareOptions);
      
      if (result.action === Share.sharedAction) {
        console.log('Imagen compartida exitosamente');
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo compartir la imagen');
    }
  }, [image]);

  const handleZoomIn = useCallback(() => {
    const newScale = Math.min(10, scale._value + 1);
    
    Animated.spring(scale, {
      toValue: newScale,
      useNativeDriver: false,
      tension: 100,
      friction: 8,
    }).start(() => {
      isZoomed.current = newScale > 1.1;
    });
  }, [scale]);

  const handleZoomOut = useCallback(() => {
    const newScale = Math.max(1, scale._value - 1);
    
    Animated.spring(scale, {
      toValue: newScale,
      useNativeDriver: false,
      tension: 100,
      friction: 8,
    }).start(() => {
      isZoomed.current = newScale > 1.1;
      if (newScale === 1) {
        handleResetZoom();
      }
    });
  }, [scale]);

  const handleResetZoom = useCallback(() => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: false,
        tension: 100,
        friction: 8,
      }),
      Animated.spring(translateX, {
        toValue: 0,
        useNativeDriver: false,
        tension: 100,
        friction: 8,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: false,
        tension: 100,
        friction: 8,
      }),
    ]).start(() => {
      isZoomed.current = false;
      lastScale.current = 1;
      lastTranslate.current = { x: 0, y: 0 };
    });
  }, [scale, translateX, translateY]);

  // Reset zoom cuando se cambia de imagen
  React.useEffect(() => {
    if (image && visible) {
      handleResetZoom();
    }
  }, [image, visible]);

  // Doble tap para zoom como Google Photos
  const lastTap = useRef(0);
  const handleDoubleTap = useCallback(() => {
    const now = Date.now();
    const DOUBLE_PRESS_DELAY = 300;
    
    if (lastTap.current && (now - lastTap.current) < DOUBLE_PRESS_DELAY) {
      if (isZoomed.current) {
        handleResetZoom();
      } else {
        // Zoom al punto donde se hizo tap (zoom 3x como Google Photos)
        Animated.spring(scale, {
          toValue: 3,
          useNativeDriver: false,
          tension: 100,
          friction: 8,
        }).start(() => {
          isZoomed.current = true;
          lastScale.current = 3;
        });
      }
    } else {
      lastTap.current = now;
    }
  }, [isZoomed.current, scale]);

  if (!image) return null;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      statusBarTranslucent={true}
      onRequestClose={onClose}
    >
      <View style={[styles.modalContainer, { backgroundColor: 'rgba(0, 0, 0, 0.98)' }]}>
        
        {/* Header minimalista */}
        <View style={[styles.header, { backgroundColor: 'transparent' }]}>
          <TouchableOpacity 
            style={[styles.closeButton, { backgroundColor: 'rgba(255, 255, 255, 0.2)' }]} 
            onPress={onClose}
          >
            <Icon name="close" size={22} color="#ffffff" />
          </TouchableOpacity>
          
          <View style={styles.headerCenter}>
            {isZoomed.current && (
              <Text style={styles.zoomIndicator}>{(scale._value).toFixed(1)}x</Text>
            )}
          </View>

          <TouchableOpacity 
            style={[styles.shareButton, { backgroundColor: 'rgba(255, 255, 255, 0.2)' }]} 
            onPress={handleShare}
          >
            <Icon name="share" size={20} color="#ffffff" />
          </TouchableOpacity>
        </View>

        {/* Área de imagen con gestos */}
        <View style={styles.content}>
          <View style={styles.imageContainer}>
            {isLoading && (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#ffffff" />
              </View>
            )}
            
            {imageError ? (
              <View style={styles.errorContainer}>
                <Icon name="error-outline" size={48} color="#ffffff" />
                <Text style={styles.errorText}>Error al cargar la imagen</Text>
              </View>
            ) : (
              <Animated.View
                style={[
                  styles.imageWrapper,
                  {
                    transform: [
                      { scale: scale },
                      { translateX: translateX },
                      { translateY: translateY },
                    ],
                  },
                ]}
                {...panResponder.panHandlers}
              >
                <TouchableOpacity
                  activeOpacity={1}
                  onPress={handleDoubleTap}
                  style={styles.imageTouchable}
                >
                  <Image
                    source={{ uri: image.fullSize }}
                    style={styles.fullImage}
                    resizeMode="contain"
                    onLoadStart={handleLoadStart}
                    onLoadEnd={handleLoadEnd}
                    onError={handleError}
                  />
                </TouchableOpacity>
              </Animated.View>
            )}
          </View>
        </View>

        {/* Footer completamente reorganizado */}
        <View style={[styles.footer, { backgroundColor: 'rgba(0, 0, 0, 0.9)' }]}>
          
          {/* PRIMERA FILA: Título y controles de zoom */}
          <View style={styles.topRow}>
            <Text style={styles.imageTitle} numberOfLines={2}>
              {image.title || 'Sin título'}
            </Text>
            
            <View style={styles.zoomControls}>
              <TouchableOpacity 
                style={[styles.zoomControlButton, { opacity: isZoomed.current ? 1 : 0.5 }]} 
                onPress={handleZoomOut}
                disabled={!isZoomed.current}
              >
                <Icon name="zoom-out" size={20} color="#ffffff" />
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.zoomControlButton} 
                onPress={handleResetZoom}
              >
                <Text style={styles.zoomResetText}>1:1</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.zoomControlButton} 
                onPress={handleZoomIn}
              >
                <Icon name="zoom-in" size={20} color="#ffffff" />
              </TouchableOpacity>
            </View>
          </View>

          {/* SEGUNDA FILA: Información de metadatos */}
          <View style={styles.metadataContainer}>
            {/* Categoría */}
            <View style={styles.metadataItem}>
              <View style={styles.metadataIcon}>
                <Icon name="category" size={16} color="#ffffff" />
              </View>
              <View style={styles.metadataTextContainer}>
                <Text style={styles.metadataLabel}>Categoría</Text>
                <Text style={styles.metadataValue}>
                  {getCategoryDisplayName(image.category)}
                </Text>
              </View>
            </View>

            {/* Fecha */}
            <View style={styles.metadataItem}>
              <View style={styles.metadataIcon}>
                <Icon name="calendar-today" size={16} color="#ffffff" />
              </View>
              <View style={styles.metadataTextContainer}>
                <Text style={styles.metadataLabel}>Fecha</Text>
                <Text style={styles.metadataValue}>
                  {new Date(image.timestamp).toLocaleDateString('es-ES', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  })}
                </Text>
              </View>
            </View>

            {/* Hora */}
            <View style={styles.metadataItem}>
              <View style={styles.metadataIcon}>
                <Icon name="schedule" size={16} color="#ffffff" />
              </View>
              <View style={styles.metadataTextContainer}>
                <Text style={styles.metadataLabel}>Hora</Text>
                <Text style={styles.metadataValue}>
                  {new Date(image.timestamp).toLocaleTimeString('es-ES', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </Text>
              </View>
            </View>

            {/* Resolución (si está disponible) */}
            {image.resolution && (
              <View style={styles.metadataItem}>
                <View style={styles.metadataIcon}>
                  <Icon name="aspect-ratio" size={16} color="#ffffff" />
                </View>
                <View style={styles.metadataTextContainer}>
                  <Text style={styles.metadataLabel}>Resolución</Text>
                  <Text style={styles.metadataValue}>{image.resolution}</Text>
                </View>
              </View>
            )}
          </View>
        </View>

        {/* Indicador de gestos */}
        {!isZoomed.current && (
          <View style={styles.gestureHint}>
            
           
          </View>
        )}
      </View>
    </Modal>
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
    'tecnologia': 'Tecnología',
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
  modalContainer: {
    flex: 1,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
    zIndex: 1000,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backdropFilter: 'blur(10px)',
  },
  shareButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backdropFilter: 'blur(10px)',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  zoomIndicator: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  content: {
    flex: 1,
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageTouchable: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 30,
  },
  errorContainer: {
    alignItems: 'center',
    padding: 30,
    gap: 12,
  },
  errorText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  fullImage: {
    width: width,
    height: height * 0.8,
    maxWidth: '100%',
    maxHeight: '100%',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 34, // Para evitar notch
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  imageTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 16,
    lineHeight: 24,
  },
  zoomControls: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 20,
    padding: 4,
    gap: 2,
  },
  zoomControlButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  zoomResetText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  metadataContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16,
    marginBottom: 10,
  },
  metadataItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: '45%',
    marginBottom: 12,
  },
  metadataIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  metadataTextContainer: {
    flex: 1,
  },
  metadataLabel: {
    color: '#cccccc',
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 2,
  },
  metadataValue: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  gestureHint: {
    position: 'absolute',
    bottom: 120,
    left: 0,
    right: 0,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    opacity: 0.7,
  },
  gestureHintText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
    fontWeight: '500',
  },
});

export default ImageModal;