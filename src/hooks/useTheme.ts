import { useState } from 'react';
import { Theme, AppSettings } from '../types';

const lightTheme: Theme = {
  mode: 'light',
  colors: {
    background: '#f8f9fa',
    surface: '#ffffff',
    primary: '#007bff',
    text: '#212529',
    textSecondary: '#6c757d',
    border: '#dee2e6',
    card: '#ffffff',
  },
};

const darkTheme: Theme = {
  mode: 'dark',
  colors: {
    background: '#0a0a0a',
    surface: '#1a1a1a',
    primary: '#007bff',
    text: '#ffffff',
    textSecondary: '#cccccc',
    border: '#2a2a2a',
    card: '#1a1a1a',
  },
};

export const useTheme = () => {
  const [settings, setSettings] = useState<AppSettings>({
    theme: darkTheme,
    layout: 'grid',
    offlineMode: false,
  });

  const toggleTheme = () => {
    setSettings(prev => ({
      ...prev,
      theme: prev.theme.mode === 'dark' ? lightTheme : darkTheme
    }));
  };

  const toggleLayout = () => {
    setSettings(prev => ({
      ...prev,
      layout: prev.layout === 'grid' ? 'list' : 'grid'
    }));
  };

  const toggleOfflineMode = () => {
    setSettings(prev => ({
      ...prev,
      offlineMode: !prev.offlineMode
    }));
  };

  return {
    theme: settings.theme,
    layout: settings.layout,
    offlineMode: settings.offlineMode,
    toggleTheme,
    toggleLayout,
    toggleOfflineMode,
  };
};