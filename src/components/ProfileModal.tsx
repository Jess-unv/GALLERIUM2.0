import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  Dimensions,
  Switch,
  Alert,
  Animated,
  ActivityIndicator,
  Linking,
  Share,
  TextInput,
} from 'react-native';
import { ProfileModalProps } from '../types';

const { width, height } = Dimensions.get('window');

// Importación simple sin tipos para evitar el error
const MaterialIcons = require('react-native-vector-icons/MaterialIcons').default;

const ProfileModal: React.FC<ProfileModalProps> = ({ 
  visible, 
  onClose, 
  theme,
  offlineMode,
  onToggleOfflineMode,
  onClearCache,
  cacheSize 
}) => {
  const [isClearingCache, setIsClearingCache] = useState(false);
  const [cacheProgress] = useState(new Animated.Value(0));
  const [userName, setUserName] = useState('Alex Garcia');
  const [userTitle, setUserTitle] = useState('Fotógrafo Profesional');
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempUserName, setTempUserName] = useState(userName);

  const handleClearCache = () => {
    Alert.alert(
      'Limpiar Caché',
      `¿Estás seguro de que quieres limpiar ${(cacheSize / 1024 / 1024).toFixed(2)}MB de caché?`,
      [
        { 
          text: 'Cancelar', 
          style: 'cancel',
        },
        { 
          text: 'Limpiar', 
          onPress: startCacheClearing, 
          style: 'destructive'
        },
      ]
    );
  };

  const startCacheClearing = () => {
    setIsClearingCache(true);
    
    // Animación de progreso
    Animated.timing(cacheProgress, {
      toValue: 1,
      duration: 1500,
      useNativeDriver: false,
    }).start(() => {
      // Simular proceso de limpieza
      setTimeout(() => {
        onClearCache();
        setIsClearingCache(false);
        cacheProgress.setValue(0);
        
        // Mostrar alerta de éxito
        Alert.alert(
          'Caché Limpiado',
          'El caché ha sido limpiado exitosamente.',
          [
            { 
              text: 'Aceptar', 
              style: 'default',
            }
          ]
        );
      }, 500);
    });
  };

  const handleEditProfile = () => {
    setIsEditingName(true);
    setTempUserName(userName);
  };

  const handleSaveName = () => {
    if (tempUserName.trim() === '') {
      Alert.alert('Error', 'El nombre no puede estar vacío');
      return;
    }

    setUserName(tempUserName.trim());
    setIsEditingName(false);
    
    Alert.alert(
      'Perfil Actualizado',
      'Tu nombre ha sido actualizado correctamente.',
      [{ text: 'Aceptar' }]
    );
  };

  const handleCancelEdit = () => {
    setIsEditingName(false);
    setTempUserName(userName);
  };

  const handleShareApp = async () => {
    try {
      const result = await Share.share({
        message: '¡Mira esta increíble aplicación Gallerium! La mejor galería de imágenes profesionales. Descárgala ahora.',
        title: 'Gallerium - Galería de Imágenes',
        url: 'https://gallerium-app.com', // URL ficticia
      });

      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // Compartido con una actividad específica
          console.log('Compartido con:', result.activityType);
        } else {
          // Compartido
          console.log('Compartido exitosamente');
        }
      } else if (result.action === Share.dismissedAction) {
        // Modal de compartir cerrado
        console.log('Compartir cancelado');
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo compartir la aplicación');
    }
  };

  const handleContactSupport = () => {
    Linking.openURL('mailto:soporte@gallerium.com?subject=Soporte Gallerium&body=Hola, necesito ayuda con...').catch(() => {
      Alert.alert('Error', 'No se pudo abrir la aplicación de correo');
    });
  };

  // Interpolación para la animación de progreso
  const progressWidth = cacheProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%']
  });

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      statusBarTranslucent={true}
      onRequestClose={onClose}
    >
      <View style={[styles.modalContainer, { backgroundColor: 'rgba(0, 0, 0, 0.8)' }]}>
        <View style={[styles.modalContent, { backgroundColor: theme.colors.surface }]}>
          <View style={[styles.modalHeader, { borderBottomColor: theme.colors.border }]}>
            <View style={styles.headerTitleContainer}>
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Mi Perfil</Text>
              <Text style={[styles.modalSubtitle, { color: theme.colors.textSecondary }]}>Gallerium</Text>
            </View>
            <TouchableOpacity 
              style={[styles.closeButton, { backgroundColor: theme.colors.card }]} 
              onPress={onClose}
              activeOpacity={0.7}
            >
              <MaterialIcons name="close" size={20} color={theme.colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView 
            style={styles.scrollContent} 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContentContainer}
          >
            <View style={[styles.profileSection, { borderBottomColor: theme.colors.border }]}>
              <View style={styles.profileImageContainer}>
                <Image 
                  source={{ uri: 'https://picsum.photos/200/200?random=profile' }}
                  style={styles.profileImageLarge}
                />
                <TouchableOpacity 
                  style={[styles.editImageButton, { backgroundColor: theme.colors.primary }]}
                  onPress={handleEditProfile}
                >
                  <MaterialIcons name="edit" size={12} color="#ffffff" />
                </TouchableOpacity>
              </View>

              {/* Edición de nombre en línea */}
              {isEditingName ? (
                <View style={styles.editNameContainer}>
                  <TextInput
                    style={[
                      styles.nameInput,
                      { 
                        color: theme.colors.text,
                        backgroundColor: theme.colors.card,
                        borderColor: theme.colors.primary
                      }
                    ]}
                    value={tempUserName}
                    onChangeText={setTempUserName}
                    placeholder="Ingresa tu nombre"
                    placeholderTextColor={theme.colors.textSecondary}
                    autoFocus={true}
                    maxLength={30}
                  />
                  <View style={styles.editButtons}>
                    <TouchableOpacity 
                      style={[styles.cancelButton, { backgroundColor: theme.colors.card }]}
                      onPress={handleCancelEdit}
                    >
                      <MaterialIcons name="close" size={16} color={theme.colors.text} />
                      <Text style={[styles.buttonText, { color: theme.colors.text }]}>Cancelar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={[styles.saveButton, { backgroundColor: theme.colors.primary }]}
                      onPress={handleSaveName}
                    >
                      <MaterialIcons name="check" size={16} color="#ffffff" />
                      <Text style={[styles.buttonText, { color: '#ffffff' }]}>Guardar</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <>
                  <Text style={[styles.profileName, { color: theme.colors.text }]}>{userName}</Text>
                  <Text style={[styles.profileTitle, { color: theme.colors.textSecondary }]}>{userTitle}</Text>
                </>
              )}
              
              <View style={styles.statsContainer}>
                <View style={styles.stat}>
                  <MaterialIcons name="photo-library" size={24} color={theme.colors.primary} />
                  <Text style={[styles.statNumber, { color: theme.colors.primary }]}>100K</Text>
                  <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Imágenes</Text>
                </View>
                <View style={styles.stat}>
                  <MaterialIcons name="category" size={24} color={theme.colors.primary} />
                  <Text style={[styles.statNumber, { color: theme.colors.primary }]}>15</Text>
                  <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Categorías</Text>
                </View>
                <View style={styles.stat}>
                  <MaterialIcons name="calendar-today" size={24} color={theme.colors.primary} />
                  <Text style={[styles.statNumber, { color: theme.colors.primary }]}>2</Text>
                  <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Años</Text>
                </View>
              </View>
            </View>

            <View style={styles.infoSection}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Configuración</Text>

              <View style={[styles.settingItem, { backgroundColor: theme.colors.card }]}>
                <View style={styles.settingInfo}>
                  <View style={styles.settingHeader}>
                    <MaterialIcons name="wifi-off" size={20} color={theme.colors.text} />
                    <Text style={[styles.settingTitle, { color: theme.colors.text }]}>Modo Offline</Text>
                  </View>
                  <Text style={[styles.settingDescription, { color: theme.colors.textSecondary }]}>
                    Caché inteligente para ver imágenes sin conexión
                  </Text>
                  <Text style={[styles.cacheSize, { color: theme.colors.textSecondary }]}>
                    Caché: {(cacheSize / 1024 / 1024).toFixed(2)}MB
                  </Text>
                  
                  {/* Animación de progreso al limpiar cache */}
                  {isClearingCache && (
                    <View style={styles.progressContainer}>
                      <Animated.View 
                        style={[
                          styles.progressBar,
                          { 
                            width: progressWidth,
                            backgroundColor: theme.colors.primary
                          }
                        ]} 
                      />
                      <Text style={[styles.progressText, { color: theme.colors.textSecondary }]}>
                        Limpiando caché...
                      </Text>
                    </View>
                  )}
                </View>
                <Switch
                  value={offlineMode}
                  onValueChange={onToggleOfflineMode}
                  trackColor={{ false: '#767577', true: '#81b0ff' }}
                  thumbColor={offlineMode ? '#007bff' : '#f4f3f4'}
                  disabled={isClearingCache}
                />
              </View>

              <TouchableOpacity 
                style={[
                  styles.settingItem, 
                  { 
                    backgroundColor: theme.colors.card,
                    opacity: isClearingCache ? 0.6 : 1
                  }
                ]}
                onPress={handleClearCache}
                activeOpacity={0.7}
                disabled={isClearingCache}
              >
                <View style={styles.settingInfo}>
                  <View style={styles.settingHeader}>
                    {isClearingCache ? (
                      <ActivityIndicator size={20} color="#ff6b6b" />
                    ) : (
                      <MaterialIcons name="delete-sweep" size={20} color="#ff6b6b" />
                    )}
                    <Text style={[styles.settingTitle, { color: theme.colors.text }]}>
                      {isClearingCache ? 'Limpiando...' : 'Limpiar Caché'}
                    </Text>
                  </View>
                  <Text style={[styles.settingDescription, { color: theme.colors.textSecondary }]}>
                    Liberar espacio de almacenamiento
                  </Text>
                </View>
                {!isClearingCache && (
                  <MaterialIcons name="chevron-right" size={20} color={theme.colors.textSecondary} />
                )}
              </TouchableOpacity>

              <View style={styles.moreOptions}>
                <TouchableOpacity 
                  style={[styles.optionButton, { backgroundColor: theme.colors.card }]}
                  onPress={handleContactSupport}
                  activeOpacity={0.7}
                >
                  <MaterialIcons name="support" size={20} color={theme.colors.primary} />
                  <Text style={[styles.optionText, { color: theme.colors.text }]}>Soporte</Text>
                  <MaterialIcons name="chevron-right" size={16} color={theme.colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <View style={[styles.appInfo, { backgroundColor: theme.colors.card }]}>
                <MaterialIcons name="photo-camera" size={32} color={theme.colors.primary} />
                <Text style={[styles.appInfoTitle, { color: theme.colors.text }]}>Gallerium v1.0.0</Text>
                <Text style={[styles.appInfoText, { color: theme.colors.textSecondary }]}>
                  La mejor galería de imágenes profesionales
                </Text>
              </View>
            </View>

            <View style={styles.actionButtons}>
              <TouchableOpacity 
                style={[styles.primaryButton, { backgroundColor: theme.colors.primary }]} 
                onPress={handleEditProfile}
                activeOpacity={0.7}
              >
                <MaterialIcons name="edit" size={16} color="#ffffff" />
                <Text style={styles.primaryButtonText}>Editar Nombre</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.secondaryButton, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]} 
                onPress={handleShareApp}
                activeOpacity={0.7}
              >
                <MaterialIcons name="share" size={16} color={theme.colors.text} />
                <Text style={[styles.secondaryButtonText, { color: theme.colors.text }]}>Compartir</Text>
              </TouchableOpacity>
            </View>
            
            {/* Espacio adicional para evitar superposición con botones del celular */}
            <View style={styles.bottomSpacer} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '85%',
    minHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomWidth: 1,
  },
  headerTitleContainer: {
    flex: 1,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  modalSubtitle: {
    fontSize: 14,
    marginTop: 2,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    flex: 1,
  },
  scrollContentContainer: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  profileSection: {
    alignItems: 'center',
    padding: 25,
    borderBottomWidth: 1,
  },
  profileImageContainer: {
    position: 'relative',
    marginBottom: 15,
  },
  profileImageLarge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: '#007bff',
  },
  editImageButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  editNameContainer: {
    alignItems: 'center',
    width: '100%',
    marginBottom: 20,
  },
  nameInput: {
    width: '80%',
    padding: 12,
    borderRadius: 8,
    borderWidth: 2,
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
  },
  editButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 4,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 4,
  },
  buttonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
    textAlign: 'center',
  },
  profileTitle: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    paddingHorizontal: 10,
  },
  stat: {
    alignItems: 'center',
    gap: 4,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  infoSection: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    marginTop: 5,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  settingInfo: {
    flex: 1,
    marginRight: 12,
  },
  settingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  settingDescription: {
    fontSize: 12,
    marginBottom: 4,
  },
  cacheSize: {
    fontSize: 11,
    fontStyle: 'italic',
  },
  progressContainer: {
    marginTop: 8,
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
    marginBottom: 4,
  },
  progressText: {
    fontSize: 10,
    fontStyle: 'italic',
  },
  moreOptions: {
    gap: 8,
    marginTop: 8,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
  },
  optionText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    fontWeight: '500',
  },
  appInfo: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
    gap: 8,
  },
  appInfoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  appInfoText: {
    fontSize: 12,
    textAlign: 'center',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 10,
    paddingHorizontal: 20,
    gap: 12,
  },
  primaryButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  secondaryButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  bottomSpacer: {
    height: 30,
  },
});

export default ProfileModal;