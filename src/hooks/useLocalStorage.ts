import { useState, useEffect, useCallback } from 'react';
import type { UserPreferences } from '@/types';

const STORAGE_KEY = 'weradio_preferences';

const defaultPreferences: UserPreferences = {
  streamMode: 'audio',
  volume: 0.8,
  theme: 'dark',
  autoPlay: false,
  showChat: true,
  quality: 'auto',
};

export function useLocalStorage() {
  const [preferences, setPreferences] = useState<UserPreferences>(defaultPreferences);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load preferences from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setPreferences({ ...defaultPreferences, ...parsed });
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
    }
    setIsLoaded(true);
  }, []);

  // Save preferences to localStorage whenever they change
  const savePreferences = useCallback((newPrefs: Partial<UserPreferences>) => {
    setPreferences((prev) => {
      const updated = { ...prev, ...newPrefs };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (error) {
        console.error('Error saving preferences:', error);
      }
      return updated;
    });
  }, []);

  const setStreamMode = useCallback((mode: UserPreferences['streamMode']) => {
    savePreferences({ streamMode: mode });
  }, [savePreferences]);

  const setVolume = useCallback((volume: number) => {
    savePreferences({ volume: Math.max(0, Math.min(1, volume)) });
  }, [savePreferences]);

  const setTheme = useCallback((theme: UserPreferences['theme']) => {
    savePreferences({ theme });
  }, [savePreferences]);

  const setAutoPlay = useCallback((autoPlay: boolean) => {
    savePreferences({ autoPlay });
  }, [savePreferences]);

  const setShowChat = useCallback((showChat: boolean) => {
    savePreferences({ showChat });
  }, [savePreferences]);

  const setQuality = useCallback((quality: UserPreferences['quality']) => {
    savePreferences({ quality });
  }, [savePreferences]);

  const clearPreferences = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setPreferences(defaultPreferences);
  }, []);

  return {
    preferences,
    isLoaded,
    setStreamMode,
    setVolume,
    setTheme,
    setAutoPlay,
    setShowChat,
    setQuality,
    savePreferences,
    clearPreferences,
  };
}
