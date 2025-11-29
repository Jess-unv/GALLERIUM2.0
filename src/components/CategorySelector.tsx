import React, { memo, useCallback } from 'react';
import {
  ScrollView,
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
} from 'react-native';
import { CategorySelectorProps } from '../types';

const CategorySelector: React.FC<CategorySelectorProps> = memo(({ 
  categories, 
  selectedCategory, 
  onSelectCategory,
  theme
}) => {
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

  const renderCategory = useCallback((category: string) => {
    const isSelected = category === selectedCategory;
    
    return (
      <TouchableOpacity
        key={category}
        style={[
          styles.categoryButton,
          { 
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.border,
          },
          isSelected && [
            styles.categoryButtonSelected, 
            { 
              backgroundColor: theme.colors.primary,
              borderColor: theme.colors.primary,
            }
          ],
        ]}
        onPress={() => onSelectCategory(category)}
        activeOpacity={0.8}
      >
        <Text
          style={[
            styles.categoryText,
            { color: theme.colors.textSecondary },
            isSelected && [
              styles.categoryTextSelected,
              { color: '#ffffff' }
            ],
          ]}
          numberOfLines={1}
        >
          {getCategoryDisplayName(category)}
        </Text>
      </TouchableOpacity>
    );
  }, [selectedCategory, onSelectCategory, theme]);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border }]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {categories.map(renderCategory)}
      </ScrollView>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    paddingVertical: 8,
  },
  scrollContent: {
    paddingHorizontal: 15,
  },
  categoryButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
  },
  categoryButtonSelected: {
    borderWidth: 1,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
  },
  categoryTextSelected: {
    fontWeight: 'bold',
  },
});

export default CategorySelector;