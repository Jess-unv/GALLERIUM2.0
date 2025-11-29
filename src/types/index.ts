export interface GalleryImage {
  id: string;
  title: string;
  category: string;
  thumbnail: string;
  fullSize: string;
  timestamp: number;
}

export interface CategorySelectorProps {
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  theme: Theme;
}

export interface GalleryGridProps {
  images: GalleryImage[];
  onImagePress: (image: GalleryImage) => void;
  layout: 'grid' | 'list';
  theme: Theme;
  onRefresh?: () => void;
  refreshing?: boolean;
}

export interface ImageModalProps {
  image: GalleryImage | null;
  visible: boolean;
  onClose: () => void;
  theme: Theme;
  onShare?: (image: GalleryImage) => void;
}

export interface GalleryItemProps {
  item: GalleryImage;
  onPress: (image: GalleryImage) => void;
  size: number;
  layout: 'grid' | 'list';
  theme: Theme;
}

export interface HeaderProps {
  onProfilePress: () => void;
  theme: Theme;
  onThemeChange: () => void;
  onLayoutChange: () => void;
  layout: 'grid' | 'list';
}

export interface ProfileModalProps {
  visible: boolean;
  onClose: () => void;
  theme: Theme;
  offlineMode: boolean;
  onToggleOfflineMode: () => void;
  onClearCache: () => void;
  cacheSize: number;
}

export interface Theme {
  mode: 'light' | 'dark';
  colors: {
    background: string;
    surface: string;
    primary: string;
    text: string;
    textSecondary: string;
    border: string;
    card: string;
  };
}

export interface AppSettings {
  theme: Theme;
  layout: 'grid' | 'list';
  offlineMode: boolean;
}