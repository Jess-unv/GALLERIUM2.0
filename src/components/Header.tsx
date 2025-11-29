import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Animated,
  Dimensions,
} from 'react-native';
import { HeaderProps } from '../types';

const { width } = Dimensions.get('window');

// Importación simple sin tipos para evitar el error
const MaterialIcons = require('react-native-vector-icons/MaterialIcons').default;

const Header: React.FC<HeaderProps> = ({ 
  onProfilePress, 
  theme, 
  onThemeChange, 
  onLayoutChange, 
  layout 
}) => {
  const [scaleValue] = useState(new Animated.Value(1));
  const [currentLogo, setCurrentLogo] = useState(
    theme.mode === 'dark' 
      ? require('../../assets/images/logohome.png')
      : require('../../assets/images/logohome2.png')
  );
  
  const flipAnim = useRef(new Animated.Value(0)).current;
  const isAnimating = useRef(false);

  const handlePressIn = () => {
    Animated.spring(scaleValue, {
      toValue: 0.9,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleValue, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const handlePress = () => {
    handlePressOut();
    onProfilePress();
  };

  // Animación flip cuando cambia el tema
  useEffect(() => {
    if (isAnimating.current) return;
    
    isAnimating.current = true;
    flipAnim.setValue(0);

    // Animación flip sincronizada
    Animated.sequence([
      // Primera mitad del flip (0° a 90°)
      Animated.timing(flipAnim, {
        toValue: 0.5,
        duration: 250,
        useNativeDriver: true,
      }),
      // Callback para cambiar el logo exactamente a la mitad
      Animated.timing(flipAnim, {
        toValue: 0.5,
        duration: 0,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Cambiar el logo exactamente a la mitad de la animación
      setCurrentLogo(
        theme.mode === 'dark' 
          ? require('../../assets/images/logohome.png')
          : require('../../assets/images/logohome2.png')
      );

      // Segunda mitad del flip (90° a 0°)
      Animated.timing(flipAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }).start(() => {
        isAnimating.current = false;
      });
    });
  }, [theme.mode]);

  // Interpolación para la rotación en 3D
  const rotateY = flipAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['0deg', '90deg', '0deg']
  });

  // Interpolación para la opacidad (se hace invisible a los 90°)
  const opacity = flipAnim.interpolate({
    inputRange: [0, 0.49, 0.51, 1],
    outputRange: [1, 1, 0, 1]
  });

  return (
    <View style={[styles.header, { backgroundColor: theme.colors.surface }]}>
      <View style={styles.leftSection}>
        <Animated.View
          style={{
            transform: [
              { perspective: 1000 },
              { rotateY: rotateY }
            ],
            opacity: opacity,
          }}
        >
          <Image 
            source={currentLogo}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>
      </View>

      <View style={styles.rightSection}>
        {/* Selector de Layout */}
        <TouchableOpacity 
          style={[styles.iconButton, { backgroundColor: theme.colors.card }]}
          onPress={onLayoutChange}
        >
          <MaterialIcons 
            name={layout === 'grid' ? 'view-module' : 'view-list'} 
            size={20} 
            color={theme.colors.text} 
          />
        </TouchableOpacity>

        {/* Selector de Tema con animación */}
        <TouchableOpacity 
          style={[styles.iconButton, { backgroundColor: theme.colors.card }]}
          onPress={onThemeChange}
        >
          <MaterialIcons 
            name={theme.mode === 'dark' ? 'light-mode' : 'dark-mode'} 
            size={20} 
            color={theme.colors.text} 
          />
        </TouchableOpacity>

        {/* Botón de Perfil */}
        <Animated.View style={{ transform: [{ scale: scaleValue }] }}>
          <TouchableOpacity 
            style={[
              styles.profileButton, 
              { borderColor: theme.colors.primary }
            ]}
            onPress={handlePress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            activeOpacity={0.8}
          >
            <Image 
              source={{ uri: 'https://picsum.photos/200/200?random=profile' }}
              style={styles.profileImage}
            />
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logo: {
    width: 150,
    height: 50,
    borderRadius: 8,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#3a3a3a',
  },
  profileButton: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    overflow: 'hidden',
    borderWidth: 2,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
});

export default Header;